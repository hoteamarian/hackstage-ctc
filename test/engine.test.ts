import { describe, expect, it } from "vitest";
import { hm, ZONES } from "@/data/zones";
import { createSim, OUT, QUEUE, SERVED, STAY, WALK } from "@/sim/engine";
import { PAYMENTS_PER_TILL_MIN, WEIGHT } from "@/sim/params";

const tillsOf = (z: (typeof ZONES)[number]) => ("pos" in z ? z.pos.reduce((n, p) => n + p.tills, 0) : 0);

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
      expect([STAY, WALK, QUEUE, SERVED]).toContain(state[i]);
      expect(x[i]).toBeGreaterThanOrEqual(0);
      expect(x[i]).toBeLessThanOrEqual(100);
      expect(y[i]).toBeGreaterThanOrEqual(0);
      expect(y[i]).toBeLessThanOrEqual(100);
    }
    expect(sim.snapshot().people).toBe(count * WEIGHT);
  });

  it("counts every person in exactly one zone, or none while walking or strolling in the open space", () => {
    const sim = createSim();
    let strolling = 0;
    for (let m = hm(20, 30); m <= hm(23, 30); m += 15) {
      sim.runUntil(m);
      const { state, zone, count } = sim.positions();
      const recount = new Array(ZONES.length).fill(0);
      for (let i = 0; i < count; i++) {
        if (state[i] === OUT || state[i] === WALK) expect(zone[i]).toBe(-1);
        else if (state[i] === QUEUE || state[i] === SERVED) expect(zone[i]).toBeGreaterThanOrEqual(0);
        if (zone[i] >= 0) recount[zone[i]]++;
        else if (state[i] === STAY) strolling++;
      }
      const { zones } = sim.snapshot();
      ZONES.forEach((z, k) => expect(zones[z.id].people, `${z.id} at ${m}`).toBe(recount[k] * WEIGHT));
    }
    expect(strolling).toBeGreaterThan(0);
  });

  it("never lets more people stay in a stage or an experience than it holds", () => {
    const sim = createSim();
    const bounded = ZONES.filter((z) => z.kind === "stage" || z.kind === "experience");
    for (let m = hm(20, 10); m <= hm(24, 30); m++) {
      sim.runUntil(m);
      const { zones } = sim.snapshot();
      for (const z of bounded) expect(zones[z.id].people, `${z.id} at ${m}`).toBeLessThanOrEqual(z.capacity);
    }
  });

  it("never takes payments faster than the tills can", () => {
    const sim = createSim();
    const sellers = ZONES.filter((z) => tillsOf(z) > 0);
    let previous = sim.stats();
    for (let m = hm(20, 10); m <= hm(24); m += 10) {
      sim.runUntil(m);
      const now = sim.stats();
      // A till takes one payment every 40 seconds: at most 1,5 a minute, plus one at the window's edge.
      for (const z of sellers) expect(now[z.id].paid - previous[z.id].paid, z.id).toBeLessThanOrEqual(tillsOf(z) * (PAYMENTS_PER_TILL_MIN * 10 + 1));
      previous = now;
    }
  });

  it("reads the queue sensors once a minute, from the people waiting at the tills", () => {
    const sim = createSim();
    sim.runUntil(hm(23, 6));
    const { state, zone, count } = sim.positions();
    const waiting = new Array(ZONES.length).fill(0);
    for (let i = 0; i < count; i++) if (state[i] === QUEUE) waiting[zone[i]]++;
    sim.step(); // the first step of 23:06 reads the sensors before anyone moves
    ZONES.forEach((z, k) => {
      if (z.kind === "bar" || z.kind === "food") expect(sim.sensor(z.id), z.id).toBe(waiting[k] * WEIGHT);
    });
  });

  it("keeps the headliner's crowd until the set ends, then lets it go", () => {
    const sim = createSim();
    let previous = 0;
    for (let m = hm(22); m <= hm(23); m++) {
      sim.runUntil(m);
      const arena = sim.snapshot().zones.arena.people;
      expect(arena, `Arena at ${m}`).toBeGreaterThanOrEqual(previous);
      previous = arena;
    }
    sim.runUntil(hm(23, 10));
    expect(sim.snapshot().zones.arena.load).toBeLessThan(0.15);
  });

  it("takes payments at the tills and records them as POS events", () => {
    const sim = createSim();
    sim.runUntil(hm(22, 30));
    const stats = sim.stats();
    expect(stats["food-corner"].paid).toBeGreaterThan(0);
    expect(stats.arena.paid).toBe(0);
    const events = sim.payments();
    expect(events.length).toBeGreaterThan(0);
    for (const e of events) expect(e.amount).toBeGreaterThan(0);
  });
});
