"use client";

import { useCallback, useSyncExternalStore } from "react";
import { clampPct, MAP_CROP, migratePinV1, type MapPin, type MapPinsFile } from "@/data/map";
import { MAP_CATALOG } from "@/data/map-catalog";
import initialPinsFile from "@/data/map-pins.json";

const STORAGE_KEY_V2 = "map-editor:pins:v2";
const STORAGE_KEY_V1 = "map-editor:pins:v1";

export type EditorPinsMap = Record<string, { x: number; y: number }>;

function pinsFromFile(): EditorPinsMap {
  const map: EditorPinsMap = {};
  const file = initialPinsFile as { version?: number; pins?: unknown };
  if (Array.isArray(file.pins)) {
    for (const pin of file.pins) {
      if (
        pin &&
        typeof pin === "object" &&
        "id" in pin &&
        "x" in pin &&
        "y" in pin &&
        typeof pin.id === "string" &&
        typeof pin.x === "number" &&
        typeof pin.y === "number"
      ) {
        const coords =
          file.version === 1
            ? migratePinV1({ id: pin.id, x: pin.x, y: pin.y })
            : { id: pin.id, x: clampPct(pin.x), y: clampPct(pin.y) };
        map[coords.id] = { x: coords.x, y: coords.y };
      }
    }
  }
  return map;
}

function readPinRecord(key: string): EditorPinsMap | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const map: EditorPinsMap = {};
    for (const [id, val] of Object.entries(parsed)) {
      if (
        val &&
        typeof val === "object" &&
        "x" in val &&
        "y" in val &&
        typeof val.x === "number" &&
        typeof val.y === "number" &&
        Number.isFinite(val.x) &&
        Number.isFinite(val.y)
      ) {
        map[id] = { x: clampPct(val.x), y: clampPct(val.y) };
      }
    }
    return map;
  } catch {
    return null;
  }
}

function saveToStorage(pins: EditorPinsMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(pins));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function loadInitialClientPins(): EditorPinsMap {
  const v2 = readPinRecord(STORAGE_KEY_V2);
  if (v2) return v2;

  const v1 = readPinRecord(STORAGE_KEY_V1);
  if (v1) {
    const migrated: EditorPinsMap = {};
    for (const [id, pos] of Object.entries(v1)) {
      const next = migratePinV1({ id, x: pos.x, y: pos.y });
      migrated[id] = { x: next.x, y: next.y };
    }
    // Save v2 and keep v1 untouched as a backup.
    saveToStorage(migrated);
    return migrated;
  }

  return pinsFromFile();
}

const SERVER_PINS: EditorPinsMap = pinsFromFile();
let currentPins: EditorPinsMap = SERVER_PINS;
let loaded = false;
let storageBound = false;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function getSnapshot(): EditorPinsMap {
  if (typeof window === "undefined") return SERVER_PINS;
  if (!loaded) {
    currentPins = loadInitialClientPins();
    loaded = true;
  }
  return currentPins;
}

function subscribe(listener: () => void): () => void {
  if (!storageBound && typeof window !== "undefined") {
    storageBound = true;
    window.addEventListener("storage", (event) => {
      if (event.key !== null && event.key !== STORAGE_KEY_V2 && event.key !== STORAGE_KEY_V1) {
        return;
      }
      currentPins = loadInitialClientPins();
      loaded = true;
      notify();
    });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function updatePins(updater: (prev: EditorPinsMap) => EditorPinsMap): void {
  const prev = getSnapshot();
  const next = updater(prev);
  if (next === prev) return;
  currentPins = next;
  loaded = true;
  saveToStorage(next);
  notify();
}

export function useEditorPins() {
  const pins = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_PINS);

  const place = useCallback((id: string, x: number, y: number) => {
    const clamped = { x: clampPct(x), y: clampPct(y) };
    updatePins((prev) => ({ ...prev, [id]: clamped }));
  }, []);

  const remove = useCallback((id: string) => {
    updatePins((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const resetToFile = useCallback(() => {
    const filePins = pinsFromFile();
    if (typeof window !== "undefined") {
      try {
        if (window.localStorage.getItem(STORAGE_KEY_V1) !== null) {
          // Keep v1 untouched; persist reset v2 so reload won't re-migrate v1.
          saveToStorage(filePins);
        } else {
          window.localStorage.removeItem(STORAGE_KEY_V2);
        }
      } catch {
        // Ignore storage errors.
      }
    }
    currentPins = filePins;
    loaded = true;
    notify();
  }, []);

  const exportFile = useCallback((): MapPinsFile => {
    const ordered: MapPin[] = [];
    for (const item of MAP_CATALOG) {
      const pos = pins[item.id];
      if (pos) {
        ordered.push({
          id: item.id,
          x: clampPct(pos.x),
          y: clampPct(pos.y),
        });
      }
    }
    return {
      version: 2,
      crop: MAP_CROP,
      pins: ordered,
    };
  }, [pins]);

  return { pins, place, remove, resetToFile, exportFile };
}
