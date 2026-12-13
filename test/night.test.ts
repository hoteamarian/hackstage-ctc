/** The dashboard's figures from the night's rows (src/night/metrics.ts), on rows written by hand. */
import { describe, expect, it } from "vitest";
import { ZONES, type ZoneId } from "@/data/zones";
import type { MinuteRow, NightSide } from "@/night/history";
import { change, compare, minutesOver, minutesOverNow, peak, risingFor } from "@/night/metrics";

/** A night where every zone is at `load` with no queue, except those given. */
function side(load: number, over: Partial<Record<ZoneId, { load?: number; queued?: number }>> = {}, gaveUp = 0): NightSide {
  const zones = {} as NightSide["zones"];
  for (const z of ZONES) zones[z.id] = { load: over[z.id]?.load ?? load, waitMin: null, queued: over[z.id]?.queued ?? 0 };
  return { zones, gaveUp, lostLei: 0, revenueLei: 0, served: 0, waitedMin: 0 };
}

function row(minute: number, food: number | null, wait: number | null, w: NightSide = side(0.5), wo: NightSide = w): MinuteRow {
  const seen = {} as MinuteRow["seen"];
  for (const z of ZONES) seen[z.id] = { load: 0.5, waitMin: null };
  seen["food-corner"] = { load: food ?? 0, waitMin: wait };
  return { minute, people: 20_000, seen, with: w, without: wo };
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

  it("adds up from the first intervention: minutes in red, hours in queues, those who gave up, the stage's peak", () => {
    const before = row(9, 0.5, 0, side(0.5, { "food-corner": { load: 0.99 } }, 100));
    const a = row(10, 0.5, 0, side(0.5, { "food-corner": { load: 0.9, queued: 600 }, "central-stage": { load: 0.3 } }, 120), side(0.5, { "food-corner": { load: 0.95, queued: 900 }, "central-stage": { load: 0.1 } }, 120));
    const b = row(11, 0.5, 0, side(0.5, { "food-corner": { load: 0.8, queued: 300 }, "central-stage": { load: 0.35 } }, 130), side(0.5, { "food-corner": { load: 0.9, queued: 600 }, "central-stage": { load: 0.12 } }, 150));
    const c = compare([before, a, b], 10)!;
    expect(c.since).toBe(10);
    expect(c.redMinutes).toEqual({ with: 1, without: 2 });
    expect(c.queueHours).toEqual({ with: 900 / 60, without: 1500 / 60 });
    expect(c.gaveUp).toEqual({ with: 10, without: 30 });
    expect(c.centralPeak).toEqual({ with: 0.35, without: 0.12 });
    expect(c.redByZone).toEqual([{ zone: "food-corner", with: 1, without: 2 }]);
  });
});
