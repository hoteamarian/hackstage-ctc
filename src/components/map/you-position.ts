"use client";

import { useSyncExternalStore } from "react";
import type { MapPoint } from "./use-simulated-walk";

const STORAGE_KEY = "fanpass:you:v1";

let cachedRaw: string | null = null;
let cachedPoint: MapPoint | null = null;
const listeners = new Set<() => void>();

function parsePoint(raw: string | null): MapPoint | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown } | null;
    if (
      parsed &&
      typeof parsed.x === "number" &&
      typeof parsed.y === "number" &&
      Number.isFinite(parsed.x) &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y };
    }
    return null;
  } catch {
    return null;
  }
}

function getSnapshot(): MapPoint | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPoint = parsePoint(raw);
  }
  return cachedPoint;
}

function getServerSnapshot(): MapPoint | null {
  return null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStoredYou(): MapPoint | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function saveYou(p: MapPoint): void {
  const point: MapPoint = { x: p.x, y: p.y };
  const raw = JSON.stringify(point);
  cachedRaw = raw;
  cachedPoint = point;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, raw);
    } catch {
      // Ignore storage quota errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function resetYou(): void {
  cachedRaw = null;
  cachedPoint = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}
