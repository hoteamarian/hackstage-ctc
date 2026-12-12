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
    expect(a.truth()).toEqual(b.truth());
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
    expect(sim.truth().people).toBe(count * WEIGHT);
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
      const { zones } = sim.truth();
      ZONES.forEach((z, k) => expect(zones[z.id].people, `${z.id} at ${m}`).toBe(recount[k] * WEIGHT));
    }
    expect(strolling).toBeGreaterThan(0);
  });

  it("never lets more people stay in a stage or an experience than it holds", () => {
    const sim = createSim();
    const bounded = ZONES.filter((z) => z.kind === "stage" || z.kind === "experience");
    for (let m = hm(20, 10); m <= hm(24, 30); m++) {
      sim.runUntil(m);
      const { zones } = sim.truth();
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
      const arena = sim.truth().zones.arena.people;
      expect(arena, `Arena at ${m}`).toBeGreaterThanOrEqual(previous);
      previous = arena;
    }
    sim.runUntil(hm(23, 10));
    expect(sim.truth().zones.arena.load).toBeLessThan(0.15);
  });

  it("gives the app to about 40% of visitors, and the heatmap draws only them", () => {
    const sim = createSim();
    sim.runUntil(hm(22));
    const { app, state, count } = sim.positions();
    let withApp = 0;
    let inside = 0;
    for (let i = 0; i < count; i++) {
      if (state[i] === OUT) continue;
      withApp += app[i];
      inside += WEIGHT;
      expect(app[i]).toBeLessThanOrEqual(WEIGHT);
    }
    expect(withApp / inside).toBeGreaterThan(0.35);
    expect(withApp / inside).toBeLessThan(0.45);
    expect(sim.signals().appInside).toBe(withApp);
  });

  it("has the teams declare only whole levels, at most every 5 minutes unless the zone jumped, at least every 10", () => {
    const sim = createSim();
    const declared = ZONES.filter((z) => !("pos" in z) && z.kind !== "entrance");
    const seen = new Map<string, number[]>();
    for (let m = hm(20, 1); m <= hm(24); m++) {
      sim.runUntil(m);
      for (const z of declared) {
        const d = sim.signals().zones[z.id].declared!;
        expect([0, 0.25, 0.5, 0.75, 1]).toContain(d.level);
        const times = seen.get(z.id) ?? [];
        if (times[times.length - 1] !== d.at) times.push(d.at);
        seen.set(z.id, times);
      }
    }
    for (const [id, times] of seen) {
      for (let k = 1; k < times.length; k++) {
        expect(times[k] - times[k - 1], id).toBeGreaterThanOrEqual(1);
        expect(times[k] - times[k - 1], id).toBeLessThanOrEqual(10);
      }
    }
  });

  it("keeps a declaration by the organizer for 10 minutes, then lets the team declare again", () => {
    const sim = createSim();
    sim.runUntil(hm(23));
    sim.declare("central-stage", 0.6);
    expect(sim.signals().zones["central-stage"].declared).toEqual({ level: 0.5, at: hm(23), by: "organizer" });
    sim.runUntil(hm(23, 9));
    expect(sim.signals().zones["central-stage"].declared?.by).toBe("organizer");
    sim.runUntil(hm(23, 12));
    expect(sim.signals().zones["central-stage"].declared?.by).toBe("team");
    expect(() => sim.declare("food-corner", 0.5)).toThrow();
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
