/**
 * "Efectul" (docs/FAZA-3.md, "Panoul organizatorului"): the demo's night against the same night with no pont and no
 * quest. Only a simulation can show this: a real festival has one night. The figures come from what happened in
 * both (the simulator's truth), not from the estimate.
 */
import { ZONES, type ZoneId } from "@/data/zones";
import type { Sim } from "@/sim/engine";

const sponsors = ZONES.filter((z) => z.kind === "sponsor").map((z) => z.id) as ZoneId[];

/** What adds up over the night: sales lost to queues (and their value, in bani), payments at sponsors. */
export interface Totals {
  lost: number;
  lostRevenue: number;
  sponsorPaid: number;
}

export function totals(sim: Sim): Totals {
  const all = sim.stats();
  const stats = Object.values(all);
  return {
    lost: stats.reduce((n, z) => n + z.lost, 0),
    lostRevenue: stats.reduce((n, z) => n + z.lostRevenue, 0),
    sponsorPaid: sponsors.reduce((n, id) => n + all[id].paid, 0),
  };
}

export interface Pair {
  with: number;
  without: number;
}

export interface NightEffect {
  /** The festival minute of the first pont or quest: the nights are the same until then. */
  since: number;
  /** Now, in minutes and as a share of capacity. */
  foodCornerWaitMin: Pair;
  centralStageLoad: Pair;
  /** Since the first one. */
  lost: Pair;
  lostRevenue: Pair;
  sponsorPaid: Pair;
}

/** The two nights compared now; `atFirst` is the totals at the first pont or quest, the same in both. */
export function nightEffect(withSim: Sim, withoutSim: Sim, atFirst: Totals, since: number): NightEffect {
  const a = withSim.truth();
  const b = withoutSim.truth();
  const ta = totals(withSim);
  const tb = totals(withoutSim);
  const since0 = (key: keyof Totals): Pair => ({ with: ta[key] - atFirst[key], without: tb[key] - atFirst[key] });
  return {
    since,
    foodCornerWaitMin: { with: a.zones["food-corner"].waitMin ?? 0, without: b.zones["food-corner"].waitMin ?? 0 },
    centralStageLoad: { with: a.zones["central-stage"].load, without: b.zones["central-stage"].load },
    lost: since0("lost"),
    lostRevenue: since0("lostRevenue"),
    sponsorPaid: since0("sponsorPaid"),
  };
}
