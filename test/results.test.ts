/**
 * The results page (docs/DASHBOARD.md, section 6) on the demo's seed and seeds 1–5: the same night with and without
 * NIBIRU, built minute by minute as the browser builds it. Measured: 4–9% fewer zone-minutes in the red, 1–3% fewer
 * people giving up a queue, Central Stage 28–33% against 13–17%, hours in queues the same within 1%.
 */
import { describe, expect, it } from "vitest";
import { hm } from "@/data/zones";
import { rowOf, type MinuteRow } from "@/night/history";
import { compare } from "@/night/metrics";
import { Director, isPlanningMinute } from "@/quests/director";
import { templateFor } from "@/quests/templates";
import { createSim } from "@/sim/engine";
import { estimate } from "@/sim/estimate";
import { DEMO_START, SEED } from "@/sim/params";
import { SCENARIO } from "@/sim/scenario";

function night(seed: number) {
  const sim = createSim(seed);
  const without = createSim(seed);
  sim.runUntil(DEMO_START);
  const director = new Director(sim);
  let first: number | null = null;
  const rows: MinuteRow[] = [rowOf(DEMO_START, estimate(sim.signals()), sim, null)];
  for (let m = DEMO_START + 1; m <= SCENARIO.end; m++) {
    sim.runUntil(m);
    if (first !== null) without.runUntil(m);
    rows.push(rowOf(m, estimate(sim.signals()), sim, first !== null ? without : null));
    if (!isPlanningMinute(m)) continue;
    const variants = director.review();
    if (variants.length === 0) continue;
    if (first === null) first = m;
    director.launch(variants[0], templateFor(variants[0]), "template");
  }
  return compare(rows, first)!;
}

describe.each([SEED, 1, 2, 3, 4, 5])("with and without NIBIRU, seed %i", (seed) => {
  const c = night(seed);

  it("starts at the first intervention, when the Arena set ends", () => {
    expect(c.since).toBe(hm(23));
  });

  it("has fewer zone-minutes in the red and fewer people giving up a queue", () => {
    expect(c.redMinutes.with).toBeLessThan(c.redMinutes.without);
    expect(c.gaveUp.with).toBeLessThan(c.gaveUp.without);
  });

  it("fills Central Stage by at least 10 points, and leaves the hours in queues no higher", () => {
    expect(c.centralPeak.with).toBeGreaterThanOrEqual(c.centralPeak.without + 0.1);
    expect(c.queueHours.with).toBeLessThanOrEqual(c.queueHours.without);
  });
});
