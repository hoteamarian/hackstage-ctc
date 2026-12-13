/**
 * The dashboard's figures, from the night's rows (src/night/history.ts): pure functions, one row per festival minute.
 * "Minutes over" counts rows, so a zone over the threshold for 6 rows was over it for 6 minutes.
 */
import { FULL_ABOVE } from "@/lib/heat";
import { POINTS, ZONES, type ZoneId } from "@/data/zones";
import { ARENA_BARS } from "@/quests/rules";
import type { MinuteRow, NightSide } from "./history";

/** Tills of each place by the Arena: its queues are averaged by them, as a newcomer meets them. */
const ARENA_TILLS = ARENA_BARS.map((z) => POINTS.filter((p) => p.zoneId === z).reduce((n, p) => n + p.tills, 0));

/** The queue by the Arena in one night, in minutes: its places' waits averaged by their tills. */
export function arenaQueue(side: NightSide): number {
  return ARENA_BARS.reduce((n, z, k) => n + (side.zones[z].waitMin ?? 0) * ARENA_TILLS[k], 0) / ARENA_TILLS.reduce((a, b) => a + b, 0);
}

/** The longest queue at the places by the Arena, in one night, in minutes. */
export function arenaLongest(side: NightSide): number {
  return Math.max(...ARENA_BARS.map((z) => side.zones[z].waitMin ?? 0));
}

/** The zones counted for "in the red": not the entrances, crowded by design when the gates open. */
export const COUNTED: ZoneId[] = ZONES.filter((z) => z.kind !== "entrance").map((z) => z.id);

type Value = (row: MinuteRow) => number | null;

/** The highest value and the first minute it was reached; null when there is no value. */
export function peak(rows: readonly MinuteRow[], value: Value): { value: number; minute: number } | null {
  let best: { value: number; minute: number } | null = null;
  for (const row of rows) {
    const v = value(row);
    if (v !== null && (best === null || v > best.value)) best = { value: v, minute: row.minute };
  }
  return best;
}

/** How many minutes the value stayed over the threshold. */
export function minutesOver(rows: readonly MinuteRow[], value: Value, threshold: number = FULL_ABOVE): number {
  let n = 0;
  for (const row of rows) {
    const v = value(row);
    if (v !== null && v > threshold) n++;
  }
  return n;
}

/** How many of the last minutes, up to now, in a row the value has been over the threshold. */
export function minutesOverNow(rows: readonly MinuteRow[], value: Value, threshold: number = FULL_ABOVE): number {
  let n = 0;
  for (let k = rows.length - 1; k >= 0; k--) {
    const v = value(rows[k]);
    if (v === null || v <= threshold) break;
    n++;
  }
  return n;
}

/** The value now minus `minutes` ago (null when either is unknown or the night is younger). */
export function change(rows: readonly MinuteRow[], value: Value, minutes: number): number | null {
  if (rows.length <= minutes) return null;
  const now = value(rows[rows.length - 1]);
  const then = value(rows[rows.length - 1 - minutes]);
  return now === null || then === null ? null : now - then;
}

/** Whether the value rose at each of the last `steps` minutes. */
export function risingFor(rows: readonly MinuteRow[], value: Value, steps: number): boolean {
  if (rows.length <= steps) return false;
  for (let k = rows.length - steps; k < rows.length; k++) {
    const now = value(rows[k]);
    const before = value(rows[k - 1]);
    if (now === null || before === null || now <= before) return false;
  }
  return true;
}

export interface Pair {
  with: number;
  without: number;
}

/**
 * "With and without NIBIRU" (docs/SCENARIU-CONCERT.md): the same simulated night run twice with the same people, from
 * the first pont or quest to the last row. What it shows: the queue by the Arena, the hours not spent in queues, the
 * give-ups and the takings.
 */
export interface Comparison {
  since: number;
  /** The queue by the Arena: now, its average over the window, and its longest. In minutes. */
  arenaQueueNow: Pair;
  arenaQueueAvg: Pair;
  arenaQueuePeak: Pair;
  /** Hours spent in queues, all fans together. */
  queueHours: Pair;
  /** Visitors who left a queue without buying (once each time they were hungry or thirsty). */
  gaveUp: Pair;
  /** Lei taken at every till. */
  revenueLei: Pair;
}

const queued = (side: NightSide) => COUNTED.reduce((n, z) => n + side.zones[z].queued, 0);

/** The comparison from the minute of the first intervention; null before there is one. */
export function compare(rows: readonly MinuteRow[], since: number | null): Comparison | null {
  if (since === null) return null;
  const after = rows.filter((r) => r.minute >= since);
  if (after.length === 0) return null;
  const start = after[0];
  const end = after[after.length - 1];
  const pair = (f: (side: NightSide) => number): Pair => ({ with: f(end.with), without: f(end.without) });
  const sum = (f: (side: NightSide) => number): Pair => ({ with: after.reduce((n, r) => n + f(r.with), 0), without: after.reduce((n, r) => n + f(r.without), 0) });
  const top = (f: (side: NightSide) => number): Pair => ({ with: Math.max(...after.map((r) => f(r.with))), without: Math.max(...after.map((r) => f(r.without))) });
  const avg = sum(arenaQueue);
  const hours = sum(queued);
  return {
    since,
    arenaQueueNow: pair(arenaQueue),
    arenaQueueAvg: { with: avg.with / after.length, without: avg.without / after.length },
    arenaQueuePeak: top(arenaLongest),
    queueHours: { with: hours.with / 60, without: hours.without / 60 },
    gaveUp: { with: end.with.gaveUp - start.with.gaveUp, without: end.without.gaveUp - start.without.gaveUp },
    revenueLei: { with: end.with.revenueLei - start.with.revenueLei, without: end.without.revenueLei - start.without.revenueLei },
  };
}

/** What the ponts and quests did: visitors moved to a place with room, their average wait there, visits to the sponsors. */
export function moved(interventions: readonly { kind: string; arrived: number; waitedMin: number }[]) {
  const ponts = interventions.filter((i) => i.kind === "pont");
  const people = ponts.reduce((n, i) => n + i.arrived, 0);
  const waited = ponts.reduce((n, i) => n + i.waitedMin, 0);
  const sponsors = interventions.filter((i) => i.kind === "quest").reduce((n, i) => n + i.arrived, 0);
  return { people, waitMin: people > 0 ? waited / people : 0, sponsors };
}
