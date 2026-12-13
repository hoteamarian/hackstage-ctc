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

/** What happened in one of the two nights: each zone, those who gave up a queue so far tonight, and how long buyers waited. */
export interface NightSide {
  zones: Record<ZoneId, { load: number; waitMin: number | null; queued: number }>;
  /** Visitors who left a queue without buying, once each time they were hungry or thirsty, since the night began. */
  gaveUp: number;
  /** Lei those visitors would have spent then (many buy later: not revenue lost), and the lei actually taken. */
  lostLei: number;
  revenueLei: number;
  /** Visitors served at food and drink since the night began, and their minutes of queue, summed. */
  served: number;
  waitedMin: number;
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
  const stats = Object.values(sim.stats());
  const waits = sim.waits();
  return {
    zones,
    gaveUp: stats.reduce((n, s) => n + s.lost, 0),
    lostLei: stats.reduce((n, s) => n + s.lostRevenue, 0) / 100,
    revenueLei: stats.reduce((n, s) => n + s.revenue, 0) / 100,
    served: waits.served,
    waitedMin: waits.minutes,
  };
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
