/**
 * The demo's peak (docs/PLAN.md, "Cifrele țintă"): at 23:00 the headliner ends at the Arena, thousands head
 * for food and drinks, and Central Stage starts a new artist almost without an audience. Run without a screen,
 * with the demo's seed. If a change breaks the demo, this fails. `pnpm sim:report` shows the whole curve.
 *
 * The rush reaches Food Corner between 23:05 and 23:08: 230 m from the Arena take over 3 minutes on foot, and the
 * crowd leaves the Arena over 4 minutes. So the queue is checked at 23:10, when it has built up.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm } from "@/data/zones";
import { createSim, type Sim, type Truth } from "@/sim/engine";
import { estimate } from "@/sim/estimate";

describe("the peak after the headliner", () => {
  let sim: Sim;
  let before: Truth;
  let lostBefore: number;
  let after: Truth;
  const central: number[] = [];

  beforeAll(() => {
    sim = createSim();
    sim.runUntil(hm(22, 55));
    before = sim.truth();
    sim.runUntil(hm(23));
    lostBefore = sim.stats()["food-corner"].lost;
    for (let m = hm(23); m <= hm(23, 30); m++) {
      sim.runUntil(m);
      central.push(sim.truth().zones["central-stage"].load);
      if (m === hm(23, 10)) after = sim.truth();
    }
  });

  it("has a full Arena and a short queue at Food Corner during the headliner", () => {
    expect(before.zones.arena.load).toBeGreaterThan(0.85);
    expect(before.zones["food-corner"].waitMin).toBeLessThanOrEqual(5);
  });

  // Walking along the walkways, the crowd from the Arena reaches Food Corner at 23:08–23:09, and the queue there
  // peaks at 30–32 minutes on the six seeds measured (docs/FAZA-3.md); 23:10 is at the peak.
  it("turns Food Corner red after the set, with a queue of about half an hour", () => {
    expect(after.zones["food-corner"].load).toBeGreaterThan(0.85);
    expect(after.zones["food-corner"].waitMin).toBeGreaterThanOrEqual(15);
    expect(after.zones["food-corner"].waitMin).toBeLessThanOrEqual(35);
  });

  it("leaves Central Stage almost empty for the new artist, without a quest, until 23:30", () => {
    expect(after.zones["central-stage"].load).toBeLessThan(0.15);
    for (const load of central) expect(load).toBeLessThan(0.2);
  });

  it("loses sales at Food Corner once the queue is too long", () => {
    expect(sim.stats()["food-corner"].lost).toBeGreaterThan(lostBefore);
  });

  it("shows the organizer the peak: Food Corner red, with the estimated queue near the real one", () => {
    const sim = createSim();
    sim.runUntil(hm(23, 10));
    const seen = estimate(sim.signals()).zones["food-corner"];
    const real = sim.truth().zones["food-corner"];
    expect(seen.load).toBeGreaterThan(0.85);
    expect(seen.waitMin).toBeGreaterThanOrEqual(15);
    expect(seen.waitMin).toBeLessThanOrEqual(35);
    expect(Math.abs((seen.waitMin ?? 0) - (real.waitMin ?? 0))).toBeLessThanOrEqual(5);
  });

  it("comes out the same on every run", () => {
    const again = createSim();
    again.runUntil(hm(23, 10));
    expect(again.truth()).toEqual(after);
  });
});

/** The behavior comes from the model, not from one lucky seed: the same peak with other seeds. */
describe.each([1, 2, 3, 4, 5])("the peak with seed %i", (seed) => {
  it("fills Food Corner after the set and leaves Central Stage almost empty", () => {
    const sim = createSim(seed);
    sim.runUntil(hm(22, 55));
    expect(sim.truth().zones["food-corner"].waitMin).toBeLessThanOrEqual(5);
    for (let m = hm(23); m <= hm(23, 30); m++) {
      sim.runUntil(m);
      const { zones } = sim.truth();
      expect(zones["central-stage"].load, `Central Stage at ${m}`).toBeLessThan(0.2);
      if (m === hm(23, 10)) {
        expect(zones["food-corner"].load).toBeGreaterThan(0.85);
        expect(zones["food-corner"].waitMin).toBeGreaterThanOrEqual(15);
        expect(zones["food-corner"].waitMin).toBeLessThanOrEqual(35);
      }
    }
  });
});
