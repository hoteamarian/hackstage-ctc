/**
 * The demo's concert (docs/SCENARIU-CONCERT.md): 40.000 visitors, 30.000 of them at NIBIRU Arena while an artist plays
 * there, the rest around the festival. Those who leave the concert for a drink go to the bars around the stage, which
 * are small for its crowd: long queues there, room 3–7 minutes away. Run without NIBIRU and without a screen, from the
 * demo's start to its end; if a change breaks the demo, this fails.
 *
 * Measured on seeds 2026 and 1–5, from 22:10 to 23:00: 25.000–27.100 in the Arena (the others of the 30.000 out for a
 * drink); the average queue by the stage 19–31 minutes, the longest 43–59; the places further away without a queue
 * (Berăria at most 5 minutes after 22:15); RevoPay's and Mango Mobile's stands at most 40% full. How close the organizer's
 * estimate stays is test/accuracy.test.ts.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm, type ZoneId } from "@/data/zones";
import { sideOf } from "@/night/history";
import { arenaLongest, arenaQueue } from "@/night/metrics";
import { createSim, type Sim } from "@/sim/engine";
import { DEMO_START } from "@/sim/params";
import { SCENARIO } from "@/sim/scenario";

const FURTHER: ZoneId[] = ["food-corner", "bar-1", "bar-2", "bar-3", "bar-4"];
const SPONSORS: ZoneId[] = ["sponsor-2", "sponsor-3"];

/** The demo's window, minute by minute, without NIBIRU. */
function concertOf(sim: Sim) {
  const out = { inside: new Set<number>(), arenaLow: Infinity, arenaHigh: 0, queueLow: Infinity, longestHigh: 0, further: 0, beraria: 0, sponsors: 0 };
  for (let m = DEMO_START; m <= SCENARIO.end; m++) {
    sim.runUntil(m);
    const t = sim.truth();
    const side = sideOf(sim);
    out.inside.add(t.people);
    out.arenaLow = Math.min(out.arenaLow, t.zones.arena.people);
    out.arenaHigh = Math.max(out.arenaHigh, t.zones.arena.people);
    out.queueLow = Math.min(out.queueLow, arenaQueue(side));
    out.longestHigh = Math.max(out.longestHigh, arenaLongest(side));
    out.further = Math.max(out.further, ...FURTHER.map((z) => t.zones[z].waitMin ?? 0));
    if (m >= DEMO_START + 5) out.beraria = Math.max(out.beraria, t.zones.beraria.waitMin ?? 0);
    out.sponsors = Math.max(out.sponsors, ...SPONSORS.map((z) => t.zones[z].load));
  }
  return out;
}

function expectTheConcert(night: ReturnType<typeof concertOf>) {
  expect([...night.inside]).toEqual([40_000]);
  expect(night.arenaLow).toBeGreaterThan(24_000);
  expect(night.arenaHigh).toBeLessThanOrEqual(30_000);
  expect(night.queueLow).toBeGreaterThanOrEqual(17);
  expect(night.longestHigh).toBeGreaterThanOrEqual(40);
  expect(night.further).toBeLessThanOrEqual(3);
  expect(night.beraria).toBeLessThanOrEqual(6);
  expect(night.sponsors).toBeLessThan(0.5);
}

describe("the concert at the Arena", () => {
  let night: ReturnType<typeof concertOf>;

  beforeAll(() => {
    night = concertOf(createSim());
  });

  it("has the 40.000 inside all along, nearly 30.000 of them in the Arena", () => {
    expect([...night.inside]).toEqual([40_000]);
    expect(night.arenaLow).toBeGreaterThan(24_000);
    expect(night.arenaHigh).toBeLessThanOrEqual(30_000);
  });

  it("makes long queues at the bars around the stage all through the set: 40 minutes at the longest", () => {
    expect(night.queueLow).toBeGreaterThanOrEqual(17);
    expect(night.longestHigh).toBeGreaterThanOrEqual(40);
  });

  it("leaves room further away, and the sponsors' stands with room for a quest", () => {
    expect(night.further).toBeLessThanOrEqual(3);
    expect(night.beraria).toBeLessThanOrEqual(6);
    expect(night.sponsors).toBeLessThan(0.5);
  });

  it("comes out the same on every run", () => {
    const again = createSim();
    again.runUntil(hm(22, 40));
    const once = createSim();
    once.runUntil(hm(22, 40));
    expect(again.truth()).toEqual(once.truth());
  });
});

/** The behavior comes from the model, not from one lucky seed: the same concert with other seeds. */
describe.each([1, 2, 3, 4, 5])("the concert with seed %i", (seed) => {
  it("has the 40.000, nearly 30.000 at the Arena, long queues by the stage, room further away", () => {
    expectTheConcert(concertOf(createSim(seed)));
  });
});
