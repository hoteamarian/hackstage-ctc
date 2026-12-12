/**
 * How far what the organizer sees is from what really happens (docs/FAZA-2.md), on the demo's seed and seeds 1–5.
 * Sampled every 5 minutes from 21:00 to 23:30: 31 moments a night, 186 in all.
 *
 * On one night alone, 31 moments are too few for "85% of the time": with the same model, a zone came out between
 * 81% and 100% depending on the seed. Six nights measure the estimate, not the luck of one.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { hm, ZONES, type ZoneId } from "@/data/zones";
import { createSim, type Truth } from "@/sim/engine";
import { appShare, estimate } from "@/sim/estimate";
import { APP_SHARE, SEED } from "@/sim/params";
import type { FestivalSnapshot } from "@/store/festival";

const samples: { truth: Truth; seen: FestivalSnapshot; share: number }[] = [];

beforeAll(() => {
  for (const seed of [SEED, 1, 2, 3, 4, 5]) {
    const sim = createSim(seed);
    for (let m = hm(21); m <= hm(23, 30); m += 5) {
      sim.runUntil(m);
      const signals = sim.signals();
      samples.push({ truth: sim.truth(), seen: estimate(signals), share: appShare(signals) });
    }
  }
});

/** Share of samples where the estimate is within `tolerance` of the truth, as a share of the zone's capacity. */
function withinShare(id: ZoneId, capacity: number, tolerance: number) {
  const ok = samples.filter(({ truth, seen }) => Math.abs(seen.zones[id].people - truth.zones[id].people) <= tolerance * capacity);
  return ok.length / samples.length;
}

describe("the organizer's estimate", () => {
  it("counts everyone inside exactly, from the gate scans", () => {
    for (const { truth, seen } of samples) expect(seen.people).toBe(truth.people);
  });

  it("puts the crowd of every zone within 15% of its capacity, 90% of the time", () => {
    for (const z of ZONES) expect(withinShare(z.id, z.capacity, 0.15), z.id).toBeGreaterThanOrEqual(0.9);
  });

  it("measures the share of visitors the app sees, close to the share that has it", () => {
    for (const { share } of samples) expect(Math.abs(share - APP_SHARE)).toBeLessThan(0.03);
  });

  it("keeps the teams' declarations within one level (25%) of the truth, 85% of the time", () => {
    for (const z of ZONES.filter((z) => !("pos" in z) && z.kind !== "entrance")) {
      const ok = samples.filter(({ truth, seen }) => {
        const d = seen.zones[z.id].declared;
        return d !== null && Math.abs(d.level - truth.zones[z.id].load) <= 0.25 + 1e-9;
      });
      expect(ok.length / samples.length, z.id).toBeGreaterThanOrEqual(0.85);
    }
  });

  it("estimates the wait at the bars and Food Corner within 5 minutes, 90% of the time", () => {
    for (const z of ZONES.filter((z) => z.kind === "bar" || z.kind === "food")) {
      const ok = samples.filter(({ truth, seen }) => Math.abs((seen.zones[z.id].waitMin ?? 0) - (truth.zones[z.id].waitMin ?? 0)) <= 5);
      expect(ok.length / samples.length, z.id).toBeGreaterThanOrEqual(0.9);
    }
  });
});
