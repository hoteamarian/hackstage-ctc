/**
 * Which night the fan's app shows (docs/PLAN.md, "Forma finală"): the organizer window it hears in the same browser,
 * minute for minute; if none speaks within `waitMs`, the same night run on this device. One organizer window at a
 * time: another is followed only after the first has been silent for `silentMs` (closed or reloaded).
 */
import type { FestivalSnapshot } from "@/store/festival";
import type { SnapshotMessage } from "./festival-channel";

export interface FanFeedOptions {
  subscribe: (onMessage: (message: SnapshotMessage) => void) => () => void;
  /** Shows a summary from an organizer window. */
  apply: (snapshot: FestivalSnapshot) => void;
  /** Runs the night on this device; returns the function that stops it. */
  startLocal: () => () => void;
  waitMs: number;
  silentMs: number;
  now?: () => number;
}

/** Starts following; returns the function that stops everything it started. */
export function startFanFeed({ subscribe, apply, startLocal, waitMs, silentMs, now = Date.now }: FanFeedOptions): () => void {
  let source: string | null = null;
  let heardAt = 0;
  let stopLocal: (() => void) | null = null;
  const unsubscribe = subscribe((message) => {
    const t = now();
    if (source !== null && message.source !== source && t - heardAt < silentMs) return;
    source = message.source;
    heardAt = t;
    if (stopLocal) {
      stopLocal();
      stopLocal = null;
    }
    apply(message.snapshot);
  });
  const timer = setTimeout(() => {
    if (source === null) stopLocal = startLocal();
  }, waitMs);
  return () => {
    clearTimeout(timer);
    unsubscribe();
    stopLocal?.();
  };
}
