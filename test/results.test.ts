/**
 * The results page on the demo's seed and seeds 1–5: the same concert with and without NIBIRU, built minute by minute
 * as the browser builds it (docs/SCENARIU-CONCERT.md; pnpm sim:effect for 30 nights).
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

  it("starts at the first intervention, during the demo", () => {
    expect(c.since).toBeGreaterThanOrEqual(DEMO_START);
    expect(c.since).toBeLessThanOrEqual(hm(22, 30));
  });

  it("has fewer people giving up a queue", () => {
    expect(c.gaveUp.with).toBeLessThan(c.gaveUp.without);
  });

  it("leaves fewer hours in queues", () => {
    expect(c.queueHours.with).toBeLessThan(c.queueHours.without);
  });

  // Measured on these six seeds, from the first pont to 23:00: 61–67% of the average queue without NIBIRU.
  it("shortens the average queue by the Arena by at least a quarter", () => {
    expect(c.arenaQueueAvg.with).toBeLessThan(0.75 * c.arenaQueueAvg.without);
  });
});
