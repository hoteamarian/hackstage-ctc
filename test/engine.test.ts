import { describe, expect, it } from "vitest";
import { hm } from "@/data/zones";
import { createSim, OUT, QUEUE, SERVED, STAY, WALK } from "@/sim/engine";

describe("simulator engine", () => {
  it("gives exactly the same night for the same seed", () => {
    const a = createSim(7);
    const b = createSim(7);
    a.runUntil(hm(23, 10));
    b.runUntil(hm(23, 10));
    expect(a.snapshot()).toEqual(b.snapshot());
    expect(a.stats()).toEqual(b.stats());
    expect(Array.from(a.positions().x)).toEqual(Array.from(b.positions().x));
  });

  it("gives a different night for another seed", () => {
    const a = createSim(7);
    const b = createSim(8);
    a.runUntil(hm(22));
    b.runUntil(hm(22));
    expect(Array.from(a.positions().x)).not.toEqual(Array.from(b.positions().x));
  });

  it("lets everyone in by 21:45 and keeps them on the map", () => {
    const sim = createSim();
    sim.runUntil(hm(21, 50));
    const { x, y, state, count } = sim.positions();
    for (let i = 0; i < count; i++) {
      expect(state[i]).not.toBe(OUT);
      expect([STAY, WALK, QUEUE, SERVED]).toContain(state[i]);
      expect(x[i]).toBeGreaterThanOrEqual(0);
      expect(x[i]).toBeLessThanOrEqual(100);
      expect(y[i]).toBeGreaterThanOrEqual(0);
      expect(y[i]).toBeLessThanOrEqual(100);
    }
  });

  it("takes payments at the tills and counts every visitor once", () => {
    const sim = createSim();
    sim.runUntil(hm(22, 30));
    const stats = sim.stats();
    expect(stats["food-corner"].paid).toBeGreaterThan(0);
    expect(stats.arena.paid).toBe(0);
    const total = Object.values(sim.snapshot().zones).reduce((n, z) => n + z.people, 0);
    expect(total).toBeLessThanOrEqual(20_000);
    expect(sim.payments().length).toBeGreaterThan(0);
  });
});
