import { useSyncExternalStore } from "react";
import type { FanState } from "./types";

const KEY = "fanpass:v1";

export function initialState(): FanState {
  return {
    version: 1,
    xpLedger: [],
    coinLedger: [],
    completedMissions: {},
    huntProgress: {},
    guesses: {},
    claimedRewards: [],
    orders: [],
    meetups: [],
    squadId: null,
    checkedIn: false,
    demoClockOffsetMs: 0,
  };
}

const SERVER_STATE: FanState = initialState();

let currentState: FanState = SERVER_STATE;
let loaded = false;
let storageBound = false;
const listeners = new Set<() => void>();

function parseStoredState(raw: string | null): FanState {
  if (!raw) return initialState();
  try {
    const parsed = JSON.parse(raw) as Partial<FanState> | null;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return initialState();
    }
    const base = initialState();
    return {
      version: 1,
      xpLedger: Array.isArray(parsed.xpLedger) ? parsed.xpLedger : base.xpLedger,
      coinLedger: Array.isArray(parsed.coinLedger) ? parsed.coinLedger : base.coinLedger,
      completedMissions:
        parsed.completedMissions && typeof parsed.completedMissions === "object"
          ? parsed.completedMissions
          : base.completedMissions,
      huntProgress:
        parsed.huntProgress && typeof parsed.huntProgress === "object"
          ? parsed.huntProgress
          : base.huntProgress,
      guesses:
        parsed.guesses && typeof parsed.guesses === "object" ? parsed.guesses : base.guesses,
      claimedRewards: Array.isArray(parsed.claimedRewards)
        ? parsed.claimedRewards
        : base.claimedRewards,
      orders: Array.isArray(parsed.orders) ? parsed.orders : base.orders,
      meetups: Array.isArray(parsed.meetups) ? parsed.meetups : base.meetups,
      squadId: typeof parsed.squadId === "string" || parsed.squadId === null ? parsed.squadId : null,
      checkedIn: typeof parsed.checkedIn === "boolean" ? parsed.checkedIn : false,
      demoClockOffsetMs:
        typeof parsed.demoClockOffsetMs === "number" && Number.isFinite(parsed.demoClockOffsetMs)
          ? parsed.demoClockOffsetMs
          : 0,
    };
  } catch {
    return initialState();
  }
}

function readFromStorage(): FanState {
  if (typeof window === "undefined") return SERVER_STATE;
  try {
    return parseStoredState(window.localStorage.getItem(KEY));
  } catch {
    return initialState();
  }
}

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function bindStorageListener(): void {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== KEY) return;
    currentState = readFromStorage();
    loaded = true;
    notify();
  });
}

export function getState(): FanState {
  if (typeof window === "undefined") return SERVER_STATE;
  if (!loaded) {
    currentState = readFromStorage();
    loaded = true;
  }
  return currentState;
}

export function setState(update: (s: FanState) => FanState): void {
  const prev = getState();
  const next = update(prev);
  currentState = next;
  loaded = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or private-mode write errors.
    }
  }
  notify();
}

export function subscribe(listener: () => void): () => void {
  bindStorageListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFanState(): FanState {
  return useSyncExternalStore(subscribe, getState, () => SERVER_STATE);
}

export function resetDemo(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  currentState = initialState();
  loaded = true;
  notify();
}

export function newId(prefix: string): string {
  const suffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${suffix}`;
}
