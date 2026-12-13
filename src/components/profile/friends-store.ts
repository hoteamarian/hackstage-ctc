"use client";

import { useMemo, useSyncExternalStore } from "react";
import { FRIENDS, type FriendTone } from "@/components/map/friends";
import rawPresets from "@/data/friend-presets.json";

export interface AddedFriend {
  presetId: string;
  seed: string;
  addedAt: number;
}

export interface ProfileFriend {
  id: string;
  name: string;
  initials: string;
  tone: FriendTone;
  city: string | null;
  source: "map" | "ticket";
  sharing: boolean;
  seed: string;
  addedAt: number | null;
}

interface FriendPreset {
  id: string;
  name: string;
  initials: string;
  tone: FriendTone;
  city: string;
}

const PRESETS = rawPresets as FriendPreset[];
const PRESET_BY_ID = new Map(PRESETS.map((preset) => [preset.id, preset]));

const STORAGE_KEY = "fanpass:friends:v1";
const EMPTY_ADDED: AddedFriend[] = [];

let cachedAdded: AddedFriend[] = EMPTY_ADDED;
let initialized = false;
const listeners = new Set<() => void>();

function parseAdded(raw: string | null): AddedFriend[] {
  if (!raw) return EMPTY_ADDED;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_ADDED;
    const valid = parsed.filter(
      (item): item is AddedFriend =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as AddedFriend).presetId === "string" &&
        typeof (item as AddedFriend).seed === "string" &&
        typeof (item as AddedFriend).addedAt === "number" &&
        PRESET_BY_ID.has((item as AddedFriend).presetId),
    );
    return valid;
  } catch {
    return EMPTY_ADDED;
  }
}

function readFromStorage(): AddedFriend[] {
  if (typeof window === "undefined") return EMPTY_ADDED;
  try {
    return parseAdded(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return EMPTY_ADDED;
  }
}

function writeAdded(next: AddedFriend[]) {
  cachedAdded = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  cachedAdded = readFromStorage();

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    cachedAdded = readFromStorage();
    for (const listener of listeners) {
      listener();
    }
  });
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AddedFriend[] {
  ensureInitialized();
  return cachedAdded;
}

function getServerSnapshot(): AddedFriend[] {
  return EMPTY_ADDED;
}

function mapFriendToProfile(friend: (typeof FRIENDS)[number]): ProfileFriend {
  return {
    id: friend.id,
    name: friend.name,
    initials: friend.initials,
    tone: friend.tone,
    city: null,
    source: "map",
    sharing: friend.sharing,
    seed: friend.id,
    addedAt: null,
  };
}

function addedFriendToProfile(entry: AddedFriend): ProfileFriend | null {
  const preset = PRESET_BY_ID.get(entry.presetId);
  if (!preset) return null;
  return {
    id: `t-${preset.id}`,
    name: preset.name,
    initials: preset.initials,
    tone: preset.tone,
    city: preset.city,
    source: "ticket",
    sharing: false,
    seed: entry.seed,
    addedAt: entry.addedAt,
  };
}

function buildAllFriends(added: AddedFriend[]): ProfileFriend[] {
  const mapFriends = FRIENDS.map(mapFriendToProfile);
  const ticketFriends = [...added]
    .sort((a, b) => b.addedAt - a.addedAt)
    .map(addedFriendToProfile)
    .filter((friend): friend is ProfileFriend => friend !== null);
  return [...mapFriends, ...ticketFriends];
}

/** Adds a random preset friend not yet added, or returns null when all 6 exist. */
export function addRandomFriend(): ProfileFriend | null {
  const current = getSnapshot();
  const existingIds = new Set(current.map((entry) => entry.presetId));
  const available = PRESETS.filter((preset) => !existingIds.has(preset.id));
  if (available.length === 0) return null;

  const preset = available[Math.floor(Math.random() * available.length)]!;
  const now = Date.now();
  const entry: AddedFriend = {
    presetId: preset.id,
    seed: `${preset.id}-${now}`,
    addedAt: now,
  };

  writeAdded([...current, entry]);
  return addedFriendToProfile(entry);
}

/** Removes an added ticket friend by id; ignores map friends. */
export function removeFriend(id: string): void {
  if (!id.startsWith("t-")) return;
  const current = getSnapshot();
  const next = current.filter((entry) => `t-${entry.presetId}` !== id);
  if (next.length === current.length) return;
  writeAdded(next);
}

/** Clears all friends added via ticket scan. */
export function resetAddedFriends(): void {
  cachedAdded = EMPTY_ADDED;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

/** Subscribes to the combined list of map friends followed by added friends (newest first). */
export function useAllFriends(): ProfileFriend[] {
  const added = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => buildAllFriends(added), [added]);
}

/** Finds a friend by id across map and added friends. */
export function findFriend(id: string): ProfileFriend | null {
  const all = buildAllFriends(getSnapshot());
  return all.find((friend) => friend.id === id) ?? null;
}
