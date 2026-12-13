/**
 * Ponts and quests in the simulator (docs/FAZA-3.md): the reaction rules, checked on every message of a night,
 * and the effect, checked as the same night with and without them on six seeds.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm } from "@/data/zones";
import { Director, runDirected } from "@/quests/director";
import { POINTS_PER_HOUR } from "@/quests/rules";
import { createSim, type MessageTrace, type Sim } from "@/sim/engine";
import { MESSAGE_COOLDOWN_MIN, PONT_GAIN_MIN, SEED } from "@/sim/params";

describe("reactions to ponts and quests", () => {
  let messages: readonly MessageTrace[];
  let director: Director;

  beforeAll(() => {
    const sim = createSim(SEED, undefined, { trace: true });
    director = new Director(sim);
    runDirected(director, hm(23, 45));
    messages = sim.messages();
  });

  it("reaches people over the night", () => {
    expect(messages.length).toBeGreaterThan(100);
    expect(director.interventions.some((i) => i.kind === "quest")).toBe(true);
    expect(director.interventions.some((i) => i.kind !== "quest")).toBe(true);
  });

  it("reaches only visitors with the app, never while they pay or are held by a set", () => {
    for (const m of messages) {
      expect(m.app).toBeGreaterThan(0);
      expect(m.paying).toBe(false);
      expect(m.heldBySet).toBe(false);
    }
  });

  it("sends each person at most one message every 30 minutes", () => {
    for (const m of messages) expect(m.sinceLast).toBeGreaterThanOrEqual(MESSAGE_COOLDOWN_MIN);
  });

  it("has a pont taken only when it saves at least 5 minutes, and more often the more it saves", () => {
    const ponts = messages.filter((m) => m.kind === "pont" && m.gainMin !== null);
    for (const m of ponts.filter((m) => m.took)) expect(m.gainMin!).toBeGreaterThanOrEqual(PONT_GAIN_MIN);
    const rate = (lo: number, hi: number) => {
      const band = ponts.filter((m) => m.gainMin! >= lo && m.gainMin! < hi);
      return band.length < 20 ? null : band.filter((m) => m.took).length / band.length;
    };
    const small = rate(PONT_GAIN_MIN, 10);
    const large = rate(15, 1_000);
    if (small !== null && large !== null) expect(large).toBeGreaterThan(small);
  });

  it("has hungry people almost never take a quest, and others sometimes", () => {
    const quests = messages.filter((m) => m.kind === "quest");
    const hungry = quests.filter((m) => m.hungry);
    const others = quests.filter((m) => !m.hungry);
    expect(hungry.filter((m) => m.took).length / Math.max(1, hungry.length)).toBeLessThan(0.05);
    expect(others.filter((m) => m.took).length / Math.max(1, others.length)).toBeGreaterThan(0.03);
  });

  it("counts as arrived only those who took it, and gives points only for arrivals", () => {
    for (const i of director.view().interventions) {
      expect(i.arrived).toBeLessThanOrEqual(i.accepted);
      if (i.arrived === 0) expect(i.pointsGiven).toBe(0);
    }
  });
});

describe.each([SEED, 1, 2, 3, 4, 5])("the same night with and without ponts and quests, seed %i", (seed) => {
  let base: Sim;
  let sim: Sim;
  let director: Director;
  const centralWithout: number[] = [];
  const centralWith: number[] = [];
  let lostWithout = 0;
  let lostWith = 0;

  beforeAll(() => {
    base = createSim(seed);
    sim = createSim(seed);
    director = new Director(sim);
    const lost = (s: Sim) => Object.values(s.stats()).reduce((n, z) => n + z.lost, 0);
    base.runUntil(hm(23));
    runDirected(director, hm(23));
    const [b0, w0] = [lost(base), lost(sim)];
    for (let m = hm(23, 5); m <= hm(23, 40); m++) {
      base.runUntil(m);
      runDirected(director, m);
      centralWithout.push(base.truth().zones["central-stage"].load);
      centralWith.push(sim.truth().zones["central-stage"].load);
    }
    lostWithout = lost(base) - b0;
    lostWith = lost(sim) - w0;
  });

  it("is the same night until the first intervention", () => {
    const a = createSim(seed);
    const b = createSim(seed);
    const d = new Director(b);
    a.runUntil(hm(22, 40));
    runDirected(d, hm(22, 40));
    expect(b.truth()).toEqual(a.truth());
  });

  // Measured on the walkways (docs/FAZA-3.md): 13–17% without, 28–33% with, so at least 15 points more on every seed.
  it("fills Central Stage: at least 10 points more at its peak, past a quarter", () => {
    const peak = (xs: number[]) => Math.max(...xs);
    expect(peak(centralWith)).toBeGreaterThanOrEqual(peak(centralWithout) + 0.1);
    expect(peak(centralWith)).toBeGreaterThanOrEqual(0.25);
  });

  it("loses fewer sales to queues between 23:00 and 23:40", () => {
    expect(lostWith).toBeLessThan(lostWithout);
  });

  it("stays within the hourly budget of points", () => {
    const given = director.view().interventions.reduce((n, i) => n + i.pointsGiven, 0);
    expect(given).toBeLessThanOrEqual(POINTS_PER_HOUR);
  });
});
