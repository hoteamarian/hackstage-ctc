/** The dashboard's figures from the night's rows (src/night/metrics.ts), on rows written by hand. */
import { describe, expect, it } from "vitest";
import { ZONES, type ZoneId } from "@/data/zones";
import type { MinuteRow, NightSide } from "@/night/history";
import { change, compare, minutesOver, minutesOverNow, moved, peak, risingFor } from "@/night/metrics";
import { ARENA_BARS } from "@/quests/rules";

/** A night where every zone is at `load` with no queue, except those given. */
function side(load: number, over: Partial<Record<ZoneId, { load?: number; queued?: number; waitMin?: number }>> = {}, gaveUp = 0): NightSide {
  const zones = {} as NightSide["zones"];
  for (const z of ZONES) zones[z.id] = { load: over[z.id]?.load ?? load, waitMin: over[z.id]?.waitMin ?? null, queued: over[z.id]?.queued ?? 0 };
  return { zones, gaveUp, lostLei: 0, revenueLei: 0, served: 0, waitedMin: 0 };
}

function row(minute: number, food: number | null, wait: number | null, w: NightSide = side(0.5), wo: NightSide = w): MinuteRow {
  const seen = {} as MinuteRow["seen"];
  for (const z of ZONES) seen[z.id] = { load: 0.5, waitMin: null };
  seen["food-corner"] = { load: food ?? 0, waitMin: wait };
  return { minute, people: 40_000, seen, with: w, without: wo };
}

const food = (r: MinuteRow) => r.seen["food-corner"].load;
const wait = (r: MinuteRow) => r.seen["food-corner"].waitMin;

describe("the night's figures", () => {
  const rows = [row(0, 0.5, 0), row(1, 0.9, 10), row(2, 0.95, 20), row(3, 0.9, 25), row(4, 0.8, 22), row(5, 0.9, 24), row(6, 0.92, 26)];

  it("finds the peak and the first minute it was reached", () => {
    expect(peak(rows, food)).toEqual({ value: 0.95, minute: 2 });
    expect(peak(rows, wait)).toEqual({ value: 26, minute: 6 });
    expect(peak([], food)).toBeNull();
  });

  it("counts the minutes over the threshold, in all and in a row up to now", () => {
    expect(minutesOver(rows, food)).toBe(5);
    expect(minutesOverNow(rows, food)).toBe(2);
  });

  it("tells the change over the last minutes, and whether it kept rising", () => {
    expect(change(rows, wait, 2)).toBe(4);
    expect(change(rows, wait, 7)).toBeNull();
    expect(risingFor(rows, wait, 2)).toBe(true);
    expect(risingFor(rows, wait, 3)).toBe(false);
  });
});

describe("with and without NIBIRU", () => {
  it("is nothing before the first intervention", () => {
    expect(compare([row(0, 0.5, 0)], null)).toBeNull();
  });

  /** Every place by the Arena at `wait` minutes, one of them (Bar Arena 3) at `longest`. */
  const arena = (wait: number, longest: number) => ({
    ...Object.fromEntries(ARENA_BARS.map((z) => [z, { waitMin: wait }])),
    "bar-6": { waitMin: longest },
  });

  it("adds up from the first intervention: the queue by the Arena, hours in queues, those who gave up, the takings", () => {
    const before = row(9, 0.5, 0, side(0.5, { "food-corner": { queued: 5_000 } }, 100));
    const a = row(10, 0.5, 0, side(0.5, { "food-corner": { queued: 600 }, ...arena(10, 10) }, 120), side(0.5, { "food-corner": { queued: 900 }, ...arena(20, 20) }, 120));
    const b = row(11, 0.5, 0, side(0.5, { "food-corner": { queued: 300 }, ...arena(14, 26) }, 130), side(0.5, { "food-corner": { queued: 600 }, ...arena(30, 40) }, 150));
    const c = compare([before, a, b], 10)!;
    expect(c.since).toBe(10);
    expect(c.queueHours).toEqual({ with: 900 / 60, without: 1500 / 60 });
    expect(c.gaveUp).toEqual({ with: 10, without: 30 });
    expect(c.arenaQueuePeak).toEqual({ with: 26, without: 40 });
    // The queue by the Arena is averaged by tills: Bar Arena 3 has 3 of the 38.
    expect(c.arenaQueueNow.with).toBeCloseTo((14 * 35 + 26 * 3) / 38);
    expect(c.arenaQueueNow.without).toBeCloseTo((30 * 35 + 40 * 3) / 38);
    expect(c.arenaQueueAvg.with).toBeCloseTo((10 + (14 * 35 + 26 * 3) / 38) / 2);
  });

  it("counts those the ponts moved, their wait there, and the visits to sponsors", () => {
    const done = moved([
      { kind: "pont", arrived: 300, waitedMin: 600 },
      { kind: "pont", arrived: 100, waitedMin: 200 },
      { kind: "quest", arrived: 50, waitedMin: 0 },
    ]);
    expect(done).toEqual({ people: 400, waitMin: 2, sponsors: 50 });
    expect(moved([])).toEqual({ people: 0, waitMin: 0, sponsors: 0 });
  });
});
