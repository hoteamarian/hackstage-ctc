/**
 * "Aglomerație" on the fan's map (docs/AGLOMERATIE.md): which places have something to say, from the summary the
 * fan's app receives. A place with a queue sensor (the bars, Food Corner) always shows its queue, red from
 * LONG_QUEUE_MIN at once, so the color always matches the minutes on the pin. Any other simulated zone shows only
 * while crowded: from over FULL_ABOVE until under FULL_EXIT, each change only once the new state has held HOLD_MIN, so
 * a zone around the threshold does not flicker. Pure: the caller keeps the memory from one summary to the next.
 */
import { hasQueueSensor, ZONES, type ZoneId } from "@/data/zones";
import { FULL_ABOVE, FULL_EXIT, LONG_QUEUE_MIN } from "./heat";

/** Festival minutes a new crowded state must hold before the map shows it. */
export const HOLD_MIN = 2;
/** A jump of the clock forward by more than this, or any jump back, starts over from the thresholds, without waiting. */
export const JUMP_MIN = 5;

export type CrowdPin = { kind: "queue"; minutes: number; long: boolean } | { kind: "crowded" };

/** A zone's crowded state as the map shows it, and since when the other state has held (null: it does not). */
interface Held {
  on: boolean;
  since: number | null;
}

export interface CrowdMemory {
  minute: number;
  held: Partial<Record<ZoneId, Held>>;
}

export interface CrowdView {
  memory: CrowdMemory;
  /** Only the places with something to say: the others are left out. */
  pins: Partial<Record<ZoneId, CrowdPin>>;
}

interface ZoneReading {
  load: number;
  waitMin: number | null;
  /** The shortest queue among the zone's points: what the fan can get by going there (docs/SIMULARE-REALISTA.md, faza B). */
  bestWaitMin?: number | null;
}

/** Minutes as the pin shows them: whole minutes, and 0 under one minute. */
export function queueMinutes(waitMin: number): number {
  return waitMin < 1 ? 0 : Math.round(waitMin);
}

export function crowdView(prev: CrowdMemory | null, zones: Record<ZoneId, ZoneReading>, minute: number): CrowdView {
  const restart = prev === null || minute < prev.minute || minute - prev.minute > JUMP_MIN;
  const held: Partial<Record<ZoneId, Held>> = {};
  const pins: Partial<Record<ZoneId, CrowdPin>> = {};

  for (const z of ZONES) {
    const { load } = zones[z.id];
    const waitMin = zones[z.id].bestWaitMin ?? zones[z.id].waitMin;
    if (hasQueueSensor(z)) {
      if (waitMin === null) continue;
      const minutes = queueMinutes(waitMin);
      pins[z.id] = { kind: "queue", minutes, long: minutes >= LONG_QUEUE_MIN };
      continue;
    }

    const before = prev && !restart ? prev.held[z.id] : undefined;
    let state: Held;
    if (!before) {
      state = { on: load > FULL_ABOVE, since: null };
    } else {
      const want = before.on ? load >= FULL_EXIT : load > FULL_ABOVE;
      if (want === before.on) {
        state = { on: before.on, since: null };
      } else {
        const since = before.since ?? minute;
        state = minute - since >= HOLD_MIN ? { on: want, since: null } : { on: before.on, since };
      }
    }
    held[z.id] = state;
    if (state.on) pins[z.id] = { kind: "crowded" };
  }

  return { memory: { minute, held }, pins };
}
