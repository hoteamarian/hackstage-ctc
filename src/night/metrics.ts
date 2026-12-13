/**
 * The dashboard's figures, from the night's rows (src/night/history.ts): pure functions, one row per festival minute.
 * "Minutes over" counts rows, so a zone over the threshold for 6 rows was over it for 6 minutes.
 */
import { FULL_ABOVE } from "@/lib/heat";
import { ZONES, type ZoneId } from "@/data/zones";
import type { MinuteRow, NightSide } from "./history";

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

/** "With and without NIBIRU", from the first intervention to the last row (docs/DASHBOARD.md, section 6). */
export interface Comparison {
  since: number;
  /** Zone-minutes over the threshold, all counted zones. */
  redMinutes: Pair;
  /** Hours spent in queues, all fans together. */
  queueHours: Pair;
  /** The average wait of those who bought food or a drink, in minutes (docs/SIMULARE-REALISTA.md, faza A). */
  waitAvg: Pair;
  /** Visitors who left a queue without buying (once each time they were hungry or thirsty), and the lei lost. */
  gaveUp: Pair;
  lostLei: Pair;
  /** Lei taken at every till: the revenue a pont really recovers (those who gave up often buy later anyway). */
  revenueLei: Pair;
  /** Central Stage's highest crowd, as a share of capacity. */
  centralPeak: Pair;
  /** Per zone, the minutes over the threshold, for the zones that went over in either night. */
  redByZone: { zone: ZoneId; with: number; without: number }[];
}

const red = (side: NightSide) => COUNTED.reduce((n, z) => n + (side.zones[z].load > FULL_ABOVE ? 1 : 0), 0);
const queued = (side: NightSide) => COUNTED.reduce((n, z) => n + side.zones[z].queued, 0);

/** The average wait of those served between two rows of one night, in minutes; 0 when nobody was served. */
export function averageWait(start: NightSide, end: NightSide): number {
  const served = end.served - start.served;
  return served > 0 ? (end.waitedMin - start.waitedMin) / served : 0;
}

/** The comparison from the minute of the first intervention; null before there is one. */
export function compare(rows: readonly MinuteRow[], since: number | null): Comparison | null {
  if (since === null) return null;
  const after = rows.filter((r) => r.minute >= since);
  if (after.length === 0) return null;
  const start = after[0];
  const end = after[after.length - 1];
  const sum = (f: (row: MinuteRow) => number) => after.reduce((n, r) => n + f(r), 0);
  const top = (f: (row: MinuteRow) => number) => after.reduce((m, r) => Math.max(m, f(r)), 0);
  const redByZone = COUNTED.map((zone) => ({
    zone,
    with: after.filter((r) => r.with.zones[zone].load > FULL_ABOVE).length,
    without: after.filter((r) => r.without.zones[zone].load > FULL_ABOVE).length,
  })).filter((z) => z.with > 0 || z.without > 0);
  return {
    since,
    redMinutes: { with: sum((r) => red(r.with)), without: sum((r) => red(r.without)) },
    queueHours: { with: sum((r) => queued(r.with)) / 60, without: sum((r) => queued(r.without)) / 60 },
    waitAvg: { with: averageWait(start.with, end.with), without: averageWait(start.without, end.without) },
    gaveUp: { with: end.with.gaveUp - start.with.gaveUp, without: end.without.gaveUp - start.without.gaveUp },
    lostLei: { with: end.with.lostLei - start.with.lostLei, without: end.without.lostLei - start.without.lostLei },
    revenueLei: { with: end.with.revenueLei - start.with.revenueLei, without: end.without.revenueLei - start.without.revenueLei },
    centralPeak: { with: top((r) => r.with.zones["central-stage"].load), without: top((r) => r.without.zones["central-stage"].load) },
    redByZone,
  };
}

/** All fans in queues at that minute, in one night: the second chart of the comparison. */
export function peopleQueued(side: NightSide): number {
  return queued(side);
}
