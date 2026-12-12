"use client";

import { useSyncExternalStore } from "react";

export const ME = { id: "me", name: "Alex", initials: "AL" } as const;

export type ChatKind = "text" | "ping" | "location";

export interface ChatMessage {
  id: string;
  threadId: string;
  from: string;
  text: string;
  kind: ChatKind;
  at: number;
  loc?: { x: number; y: number; label: string };
}

const MESSAGES_KEY = "fanpass:chat:v1";
const READ_KEY = "fanpass:chat:read:v1";
const MANUAL_KEY = "fanpass:chat:manual";
const CHANNEL_NAME = "fanpass-chat";
const MAX_MESSAGES = 200;
const MANUAL_TTL_MS = 5000;

const EMPTY_MESSAGES: ChatMessage[] = [];

let cachedMessages: ChatMessage[] = EMPTY_MESSAGES;
let cachedReadMap: Record<string, number> = {};
let initialized = false;
let msgCounter = 0;
let channel: BroadcastChannel | null = null;
const listeners = new Set<() => void>();

function readMessagesFromStorage(): ChatMessage[] {
  if (typeof window === "undefined") return EMPTY_MESSAGES;
  try {
    const raw = window.localStorage.getItem(MESSAGES_KEY);
    if (!raw) return EMPTY_MESSAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChatMessage[]) : EMPTY_MESSAGES;
  } catch {
    return EMPTY_MESSAGES;
  }
}

function readMapFromStorage(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function reloadFromStorage() {
  cachedMessages = readMessagesFromStorage();
  cachedReadMap = readMapFromStorage();
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  reloadFromStorage();

  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => {
        reloadFromStorage();
        emitLocal();
      };
    } catch {
      channel = null;
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === MESSAGES_KEY || e.key === READ_KEY || e.key === null) {
      reloadFromStorage();
      emitLocal();
    }
  });
}

function emitLocal() {
  for (const listener of listeners) {
    listener();
  }
}

function broadcastChanged() {
  if (!channel) return;
  try {
    channel.postMessage("changed");
  } catch {
    // Ignore broadcast failures in restricted contexts.
  }
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ChatMessage[] {
  ensureInitialized();
  return cachedMessages;
}

function getServerSnapshot(): ChatMessage[] {
  return EMPTY_MESSAGES;
}

export function useChat(): ChatMessage[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getChatMessages(): ChatMessage[] {
  ensureInitialized();
  return cachedMessages;
}

export function sendMessage(m: Omit<ChatMessage, "id" | "at">): ChatMessage {
  ensureInitialized();
  const now = Date.now();
  msgCounter += 1;
  const msg: ChatMessage = {
    ...m,
    id: `${now}-${msgCounter}`,
    at: now,
  };

  const base = readMessagesFromStorage();
  const next = [...base, msg].slice(-MAX_MESSAGES);
  cachedMessages = next;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }

  emitLocal();
  broadcastChanged();
  return msg;
}

export function markRead(threadId: string, viewer: string): void {
  ensureInitialized();
  if (typeof window === "undefined") return;

  let latestFromOther = 0;
  for (const m of cachedMessages) {
    if (m.threadId === threadId && m.from !== viewer && m.at > latestFromOther) {
      latestFromOther = m.at;
    }
  }
  if (latestFromOther === 0) return;

  const currentMap = readMapFromStorage();
  const key = `${viewer}:${threadId}`;
  if ((currentMap[key] ?? 0) >= latestFromOther) return;

  const nextMap = { ...currentMap, [key]: latestFromOther };
  cachedReadMap = nextMap;
  // Clone cachedMessages reference so useChat subscribers re-evaluate unreadCount.
  cachedMessages = [...cachedMessages];

  try {
    window.localStorage.setItem(READ_KEY, JSON.stringify(nextMap));
  } catch {
    // Ignore storage errors.
  }

  emitLocal();
  broadcastChanged();
}

export function unreadCount(messages: ChatMessage[], threadId: string, viewer: string): number {
  ensureInitialized();
  const readAt = cachedReadMap[`${viewer}:${threadId}`] ?? 0;
  let count = 0;
  for (const m of messages) {
    if (m.threadId === threadId && m.from !== viewer && m.at > readAt) {
      count += 1;
    }
  }
  return count;
}

export function clearChat(): void {
  ensureInitialized();
  cachedMessages = EMPTY_MESSAGES;
  cachedReadMap = {};

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(MESSAGES_KEY);
      window.localStorage.removeItem(READ_KEY);
    } catch {
      // Ignore storage errors.
    }
  }

  emitLocal();
  broadcastChanged();
}

export function setManualHeartbeat(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MANUAL_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors.
  }
}

export function isManualActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(MANUAL_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < MANUAL_TTL_MS;
  } catch {
    return false;
  }
}
