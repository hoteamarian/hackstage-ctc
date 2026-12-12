/**
 * The night, minute by minute (docs/DASHBOARD.md, "Istoricul serii"): one row per festival minute with what the
 * organizer saw (the estimate) and what really happened in the two simulated nights, with NIBIRU and without. The
 * dashboard's peaks, minutes over the threshold, small lines and the comparison all come from these rows.
 */
import { ZONES, type ZoneId } from "@/data/zones";
import type { Sim } from "@/sim/engine";
import type { FestivalSnapshot } from "@/store/festival";

/** What the organizer saw of a zone at that minute. */
export interface SeenZone {
  load: number;
  waitMin: number | null;
}

/** What happened in one of the two nights: each zone, and those who gave up a queue so far tonight. */
export interface NightSide {
  zones: Record<ZoneId, { load: number; waitMin: number | null; queued: number }>;
  /** Visitors who saw a queue and left without buying, since the night began. */
  gaveUp: number;
}

export interface MinuteRow {
  minute: number;
  /** Everyone inside, from the gate scans. */
  people: number;
  seen: Record<ZoneId, SeenZone>;
  with: NightSide;
  without: NightSide;
}

export function sideOf(sim: Sim): NightSide {
  const truth = sim.truth();
  const zones = {} as NightSide["zones"];
  for (const z of ZONES) {
    const t = truth.zones[z.id];
    zones[z.id] = { load: t.load, waitMin: t.waitMin, queued: t.queued };
  }
  const gaveUp = Object.values(sim.stats()).reduce((n, s) => n + s.lost, 0);
  return { zones, gaveUp };
}

/**
 * The row of a minute. `without` is the night with no ponts and no quests, or null before the first of them, when the
 * two nights are still the same (every person draws their own random numbers): its side is then the same as `with`.
 */
export function rowOf(minute: number, view: Pick<FestivalSnapshot, "people" | "zones">, withNight: Sim, withoutNight: Sim | null): MinuteRow {
  const seen = {} as MinuteRow["seen"];
  for (const z of ZONES) seen[z.id] = { load: view.zones[z.id].load, waitMin: view.zones[z.id].waitMin };
  const withSide = sideOf(withNight);
  return { minute, people: view.people, seen, with: withSide, without: withoutNight ? sideOf(withoutNight) : withSide };
}
