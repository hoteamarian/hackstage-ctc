"use client";

import { useSyncExternalStore } from "react";

export const ME_ID = "me";

export interface Ping {
  id: string;
  from: string;
  to: string;
  at: number;
}

const PINGS_KEY = "fanpass:ping:v1";
const MANUAL_KEY = "fanpass:ping:manual";
const CHANNEL_NAME = "fanpass-ping";
const MAX_PINGS = 100;
const MANUAL_TTL_MS = 5000;

const EMPTY_PINGS: Ping[] = [];

let cachedPings: Ping[] = EMPTY_PINGS;
let initialized = false;
let pingCounter = 0;
let channel: BroadcastChannel | null = null;
const listeners = new Set<() => void>();

function readPingsFromStorage(): Ping[] {
  if (typeof window === "undefined") return EMPTY_PINGS;
  try {
    const raw = window.localStorage.getItem(PINGS_KEY);
    if (!raw) return EMPTY_PINGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Ping[]) : EMPTY_PINGS;
  } catch {
    return EMPTY_PINGS;
  }
}

function reloadFromStorage() {
  cachedPings = readPingsFromStorage();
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
    // Ignore broadcast errors in restricted contexts.
  }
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
    if (e.key === PINGS_KEY || e.key === null) {
      reloadFromStorage();
      emitLocal();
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

function getSnapshot(): Ping[] {
  ensureInitialized();
  return cachedPings;
}

function getServerSnapshot(): Ping[] {
  return EMPTY_PINGS;
}

export function usePings(): Ping[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setPingManualHeartbeat(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MANUAL_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors.
  }
}

export function isPingManualActive(): boolean {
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

export function sendPing(from: string, to: string): Ping {
  ensureInitialized();
  const now = Date.now();
  pingCounter += 1;
  const ping: Ping = {
    id: `${now}-${pingCounter}`,
    from,
    to,
    at: now,
  };

  const base = readPingsFromStorage();
  const next = [...base, ping].slice(-MAX_PINGS);
  cachedPings = next;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PINGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }

  emitLocal();
  broadcastChanged();

  if (typeof window !== "undefined" && from === ME_ID && to !== ME_ID) {
    window.setTimeout(() => {
      if (!isPingManualActive()) {
        sendPing(to, ME_ID);
      }
    }, 3000);
  }

  return ping;
}
