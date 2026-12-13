/**
 * The demo's peak (docs/PLAN.md, "Cifrele țintă"; docs/SIMULARE-REALISTA.md): 100.000 visitors; at 23:00 the headliner
 * ends at the Arena and its 30.000 leave over a quarter of an hour, most toward food and drinks; Central Stage starts a
 * new artist almost without an audience. Run without a screen, with the demo's seed. If a change breaks the demo, this
 * fails. `pnpm sim:report` shows the whole curve.
 *
 * Measured on seeds 2026 and 1–5: during the headliner Food Corner waits 4–6 minutes and Berăria 14–16; after it,
 * Berăria peaks at 22–26 minutes between 23:15 and 23:24, Food Corner at 14–16 around 23:16–23:20, the bars at 13–15,
 * and Central Stage stays at 9–10% until 23:30. The estimate stays within 5 minutes of every real queue.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm, type ZoneId } from "@/data/zones";
import { createSim, type Sim, type Truth } from "@/sim/engine";
import { estimate } from "@/sim/estimate";

const FNB: ZoneId[] = ["beraria", "food-corner", "terasa-arena", "bar-1", "bar-2", "bar-3", "bar-4"];

/** The night from 23:00 to 23:40, minute by minute: each queue's peak, Central Stage's highest crowd, the estimate's largest miss. */
function peakOf(sim: Sim) {
  const peak = {} as Record<ZoneId, { wait: number; at: number }>;
  let central = 0;
  let miss = 0;
  for (let m = hm(23); m <= hm(23, 40); m++) {
    sim.runUntil(m);
    const zones = sim.truth().zones;
    const seen = estimate(sim.signals()).zones;
    for (const z of FNB) {
      const w = zones[z].waitMin ?? 0;
      if (!peak[z] || w > peak[z].wait) peak[z] = { wait: w, at: m };
      miss = Math.max(miss, Math.abs((seen[z].waitMin ?? 0) - w));
    }
    if (m <= hm(23, 30)) central = Math.max(central, zones["central-stage"].load);
  }
  return { peak, central, miss };
}

describe("the peak after the headliner", () => {
  let sim: Sim;
  let before: Truth;
  let lostBefore: number;
  let night: ReturnType<typeof peakOf>;

  beforeAll(() => {
    sim = createSim();
    sim.runUntil(hm(22, 55));
    before = sim.truth();
    lostBefore = Object.values(sim.stats()).reduce((n, s) => n + s.lost, 0);
    night = peakOf(sim);
  });

  it("has a full Arena and short queues at the food during the headliner", () => {
    expect(before.zones.arena.load).toBeGreaterThan(0.95);
    expect(before.zones["food-corner"].waitMin).toBeLessThanOrEqual(8);
    expect(before.zones.beraria.waitMin).toBeLessThanOrEqual(18);
  });

  it("builds the longest queue, at Berăria, to 20–30 minutes a quarter of an hour after the set", () => {
    expect(night.peak.beraria.wait).toBeGreaterThanOrEqual(20);
    expect(night.peak.beraria.wait).toBeLessThanOrEqual(30);
    expect(night.peak.beraria.at).toBeGreaterThanOrEqual(hm(23, 10));
    expect(night.peak.beraria.at).toBeLessThanOrEqual(hm(23, 30));
  });

  it("raises Food Corner to a quarter of an hour, and the bars less", () => {
    expect(night.peak["food-corner"].wait).toBeGreaterThanOrEqual(10);
    expect(night.peak["food-corner"].wait).toBeLessThanOrEqual(20);
    for (const bar of ["bar-1", "bar-2", "bar-3", "bar-4"] as ZoneId[]) expect(night.peak[bar].wait, bar).toBeLessThanOrEqual(20);
  });

  it("leaves Central Stage almost empty for the new artist, without a quest, until 23:30", () => {
    expect(night.central).toBeLessThan(0.15);
  });

  it("loses sales once the queues are too long", () => {
    expect(Object.values(sim.stats()).reduce((n, s) => n + s.lost, 0)).toBeGreaterThan(lostBefore);
  });

  it("shows the organizer every queue within 5 minutes of the real one", () => {
    expect(night.miss).toBeLessThanOrEqual(5);
  });

  it("comes out the same on every run", () => {
    const a = createSim();
    const b = createSim();
    a.runUntil(hm(23, 10));
    b.runUntil(hm(23, 10));
    expect(a.truth()).toEqual(b.truth());
  });
});

/** The behavior comes from the model, not from one lucky seed: the same peak with other seeds. */
describe.each([1, 2, 3, 4, 5])("the peak with seed %i", (seed) => {
  it("builds the longest queue at Berăria after the set and leaves Central Stage almost empty", () => {
    const sim = createSim(seed);
    sim.runUntil(hm(22, 55));
    expect(sim.truth().zones["food-corner"].waitMin).toBeLessThanOrEqual(8);
    const night = peakOf(sim);
    expect(night.peak.beraria.wait).toBeGreaterThanOrEqual(18);
    expect(night.peak.beraria.wait).toBeLessThanOrEqual(32);
    expect(night.peak["food-corner"].wait).toBeGreaterThanOrEqual(10);
    expect(night.central).toBeLessThan(0.15);
    expect(night.miss).toBeLessThanOrEqual(6);
  });
});
