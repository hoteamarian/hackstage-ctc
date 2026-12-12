/**
 * The demo's peak (docs/PLAN.md, "Cifrele țintă"): at 23:00 the headliner ends at the Arena, thousands head
 * for food and drinks, and Central Stage starts a new artist almost without an audience. Run without a screen,
 * with the demo's seed. If a change breaks the demo, this fails. `pnpm sim:report` shows the whole curve.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm } from "@/data/zones";
import { createSim, type Sim } from "@/sim/engine";
import type { FestivalSnapshot } from "@/store/festival";

describe("the peak after the headliner", () => {
  let sim: Sim;
  let before: FestivalSnapshot;
  let lostBefore: number;
  let after: FestivalSnapshot;

  beforeAll(() => {
    sim = createSim();
    sim.runUntil(hm(22, 55));
    before = sim.snapshot();
    sim.runUntil(hm(23));
    lostBefore = sim.stats()["food-corner"].lost;
    sim.runUntil(hm(23, 5));
    after = sim.snapshot();
  });

  it("has a short queue at Food Corner during the headliner (about 4 minutes)", () => {
    expect(before.zones["food-corner"].waitMin).toBeGreaterThanOrEqual(2);
    expect(before.zones["food-corner"].waitMin).toBeLessThanOrEqual(6);
    expect(before.zones.arena.load).toBeGreaterThan(0.85);
  });

  it("turns Food Corner red by 23:05, with a queue of about 20 minutes", () => {
    expect(after.zones["food-corner"].waitMin).toBeGreaterThanOrEqual(15);
    expect(after.zones["food-corner"].waitMin).toBeLessThanOrEqual(25);
    expect(after.zones["food-corner"].load).toBeGreaterThan(0.85);
  });

  it("leaves Central Stage almost empty for the new artist", () => {
    expect(after.zones["central-stage"].load).toBeLessThan(0.15);
  });

  it("loses sales at Food Corner once the queue is too long", () => {
    expect(sim.stats()["food-corner"].lost).toBeGreaterThan(lostBefore);
  });

  it("comes out the same on every run", () => {
    const again = createSim();
    again.runUntil(hm(23, 5));
    expect(again.snapshot()).toEqual(after);
  });
});
