/**
 * Ponts and quests in the simulator (docs/SCENARIU-CONCERT.md): the reaction rules, checked on every message of a
 * night, and the effect, checked as the same night with and without them on six seeds.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm, type ZoneId } from "@/data/zones";
import { Director, runDirected } from "@/quests/director";
import { ARENA_BARS } from "@/quests/rules";
import { createSim, type Launch, type MessageTrace, type Sim } from "@/sim/engine";
import { DEMO_START, MESSAGE_COOLDOWN_MIN, PONT_GAIN_MIN, SEED } from "@/sim/params";
import { SCENARIO } from "@/sim/scenario";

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

  it("runs one pont at a time, for the queues by the Arena, and quests only to the sponsors' stands", () => {
    const ponts = director.interventions.filter((i) => i.kind === "pont").sort((a, b) => a.startedAt - b.startedAt);
    expect(ponts.length).toBeGreaterThan(2);
    for (let k = 1; k < ponts.length; k++) expect(ponts[k].startedAt).toBeGreaterThanOrEqual(ponts[k - 1].endedAt ?? ponts[k - 1].endsAt);
    for (const p of ponts) expect(p.sources).toEqual([...ARENA_BARS]);
    for (const q of director.interventions.filter((i) => i.kind === "quest")) {
      expect(["sponsor-1", "sponsor-2", "sponsor-3"]).toContain(q.to);
      expect(q.sources.length).toBeGreaterThan(0);
    }
  });

  it("counts as arrived only those who took it, and gives points only for arrivals", () => {
    for (const i of director.view().interventions) {
      expect(i.arrived).toBeLessThanOrEqual(i.accepted);
      if (i.arrived === 0) expect(i.pointsGiven).toBe(0);
    }
  });
});

/** The concert of the demo (docs/SCENARIU-CONCERT.md), from 22:10 to 23:00, with NIBIRU from 22:10 as in the browser. */
describe.each([SEED, 1, 2, 3, 4, 5])("the same concert with and without ponts and quests, seed %i", (seed) => {
  let base: Sim;
  let sim: Sim;
  let director: Director;
  let byArenaWithout = 0;
  let byArenaWith = 0;
  let lostWithout = 0;
  let lostWith = 0;

  beforeAll(() => {
    base = createSim(seed);
    sim = createSim(seed);
    director = new Director(sim);
    const lost = (s: Sim) => Object.values(s.stats()).reduce((n, z) => n + z.lost, 0);
    const queued = (s: Sim) => ARENA_BARS.reduce((n, z) => n + s.truth().zones[z].queued, 0);
    base.runUntil(DEMO_START);
    runDirected(director, DEMO_START);
    const [b0, w0] = [lost(base), lost(sim)];
    for (let m = DEMO_START + 1; m <= SCENARIO.end; m++) {
      base.runUntil(m);
      runDirected(director, m);
      byArenaWithout += queued(base);
      byArenaWith += queued(sim);
    }
    lostWithout = lost(base) - b0;
    lostWith = lost(sim) - w0;
  });

  it("is the same night until the first intervention", () => {
    const a = createSim(seed);
    const b = createSim(seed);
    const d = new Director(b);
    a.runUntil(DEMO_START);
    runDirected(d, DEMO_START);
    expect(b.truth()).toEqual(a.truth());
  });

  // Measured on these six seeds: 59–67% of the visitor-minutes, 38–51% of the give-ups.
  it("shortens the queues by the Arena by at least a quarter: fewer visitor-minutes in them", () => {
    expect(byArenaWith).toBeLessThan(0.75 * byArenaWithout);
  });

  it("loses far fewer sales to queues during the concert", () => {
    expect(lostWith).toBeLessThan(0.65 * lostWithout);
  });

  // Measured on 30 nights (pnpm sim:effect): ~285 visits on average, 264–307 in the 95% interval.
  it("brings people from the crowded zones to the sponsors' stands with quests", () => {
    const toSponsors = director.view().interventions.filter((i) => i.kind === "quest" && i.to?.startsWith("sponsor-"));
    expect(toSponsors.reduce((n, i) => n + i.arrived, 0)).toBeGreaterThan(100);
  });

});

describe("a quest's reach", () => {
  it("reaches only those staying in its crowded zones, and follows them when the director changes them", () => {
    const sim = createSim(SEED, undefined, { trace: true });
    sim.runUntil(hm(22, 20));
    sim.launch({
      id: "quest:test",
      kind: "quest",
      from: null,
      to: "sponsor-2",
      sources: ["food-corner"],
      destinations: [],
      points: 150,
      fromWaitMin: 0,
      toWaitMin: 0,
      startedAt: hm(22, 20),
      endsAt: hm(22, 40),
      maxAccepted: 3_000,
    });
    sim.runUntil(hm(22, 26));
    const first = sim.messages().filter((m) => m.launchId === "quest:test");
    expect(first.length).toBeGreaterThan(0);
    for (const m of first) expect(m.zone).toBe("food-corner");
    sim.updateSources("quest:test", ["beraria"]);
    sim.runUntil(hm(22, 32));
    const later = sim.messages().filter((m) => m.launchId === "quest:test" && m.minute > hm(22, 26));
    expect(later.length).toBeGreaterThan(0);
    for (const m of later) expect(m.zone).toBe("beraria");
  });
});

describe("a group of queues, a quota that grows", () => {
  const pont = (id: string, minute: number, extra: Partial<Launch>): Launch => ({
    id,
    kind: "pont",
    from: "bar-6",
    to: "bar-3",
    destinations: [{ to: "bar-3", toWaitMin: 0, maxAccepted: 3_000 }],
    points: 40,
    fromWaitMin: 25,
    toWaitMin: 0,
    startedAt: minute,
    endsAt: minute + 20,
    maxAccepted: 3_000,
    ...extra,
  });

  it("reaches the queues of every place of its group, more people than from one of them", () => {
    const reach = (sources: ZoneId[]) => {
      const sim = createSim(SEED);
      sim.runUntil(hm(23, 12));
      sim.launch(pont("p", hm(23, 12), { sources }));
      sim.runUntil(hm(23, 13));
      return sim.launches()[0].sent;
    };
    expect(reach(["bar-6", "bar-5", "terasa-arena", "bar-7"])).toBeGreaterThan(reach(["bar-6"]));
  });

  it("keeps a quota until the director raises it, never below those who already took it, and knows who is on the way", () => {
    const sim = createSim(SEED);
    sim.runUntil(hm(23, 10));
    sim.launch(pont("q", hm(23, 10), { sources: ["bar-6", "bar-5", "terasa-arena", "bar-7"], destinations: [{ to: "bar-3", toWaitMin: 0, maxAccepted: 100 }], maxAccepted: 100 }));
    sim.runUntil(hm(23, 16));
    expect(sim.launches()[0].accepted).toBe(100);
    sim.updatePont("q", { fromWaitMin: 25, toWaits: [0], quotas: [600] });
    sim.runUntil(hm(23, 18));
    const st = sim.launches()[0];
    expect(st.accepted).toBeGreaterThan(100);
    expect(st.accepted).toBeLessThanOrEqual(600);
    expect(st.onTheWay[0]).toBeGreaterThan(0);
    expect(st.onTheWay[0] + st.arrived).toBeLessThanOrEqual(st.byDestination[0]);
    sim.updatePont("q", { fromWaitMin: 25, toWaits: [0], quotas: [50] });
    sim.runUntil(hm(23, 20));
    expect(sim.launches()[0].accepted).toBe(st.accepted);
  });
});
