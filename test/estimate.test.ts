/** The organizer's estimate on hand-made signals (docs/FAZA-2.md): each rule on its own. */
import { describe, expect, it } from "vitest";
import { hm, POINTS, ZONES, type ZoneId } from "@/data/zones";
import type { PointSignals, Signals, ZoneSignals } from "@/sim/engine";
import { appShare, estimate, estimateWait, ratePerMin } from "@/sim/estimate";
import { APP_SHARE } from "@/sim/params";

const empty = (z: (typeof ZONES)[number]): ZoneSignals => ({
  payments: "pos" in z ? [] : null,
  queue: z.kind === "bar" || z.kind === "food" ? [0] : null,
  app: 0,
  approaching: 0,
  declared: null,
  clues: 0,
});

const camera = (zoneId: ZoneId) => ZONES.find((z) => z.id === zoneId)!.kind === "bar" || ZONES.find((z) => z.id === zoneId)!.kind === "food";

function signals(
  minute: number,
  entered: number,
  appInside: number,
  zones: Partial<Record<ZoneId, Partial<ZoneSignals>>>,
  points: Record<string, Partial<PointSignals>> = {},
): Signals {
  return {
    minute,
    entered,
    exited: 0,
    appInside,
    zones: Object.fromEntries(ZONES.map((z) => [z.id, { ...empty(z), ...zones[z.id] }])) as Record<ZoneId, ZoneSignals>,
    points: Object.fromEntries(POINTS.map((p) => [p.id, { payments: [], queue: camera(p.zoneId) ? [0] : null, ...points[p.id] }])),
  };
}

describe("estimate", () => {
  it("averages a history over the most recent full minutes", () => {
    expect(ratePerMin([30, 20, 10], 2)).toBe(25);
    expect(ratePerMin([30], 5)).toBe(30);
    expect(ratePerMin([], 2)).toBe(0);
  });

  it("estimates the wait with Little's law, or at the tills' full pace before any payment", () => {
    expect(estimateWait(600, 60, 40)).toBe(10);
    expect(estimateWait(0, 60, 40)).toBe(0);
    expect(estimateWait(600, 0, 40)).toBe(10); // 40 tills × 1,5 = 60 a minute
    expect(estimateWait(600, 0, 40, 1)).toBe(15); // a stall that cooks: 1 a minute
  });

  it("measures the share of visitors the app sees from the gate scans", () => {
    expect(appShare({ entered: 10_000, appInside: 4_100 })).toBeCloseTo(0.41);
    expect(appShare({ entered: 0, appInside: 0 })).toBe(APP_SHARE);
  });

  it("counts everyone inside from the gate scans and each zone's crowd from the app", () => {
    const view = estimate(signals(hm(22), 20_000, 8_000, { arena: { app: 4_000 }, "food-corner": { app: 200 } }));
    expect(view.people).toBe(20_000);
    expect(view.zones.arena).toMatchObject({ people: 10_000, source: "app" });
    expect(view.zones.arena.load).toBeCloseTo(10_000 / 30_000);
    expect(view.zones["food-corner"]).toMatchObject({ people: 500, source: "app" });
  });

  it("subtracts those scanned out at the gates, and measures the app's share against those still inside", () => {
    const s = { ...signals(hm(23, 30), 100_000, 30_000, {}), exited: 25_000 };
    expect(estimate(s).people).toBe(75_000);
    expect(appShare(s)).toBeCloseTo(0.4);
  });

  it("estimates each point's wait from its own camera and tills, and the zone's as their average by tills", () => {
    // Row A: 150 waiting, 15 payments a minute, above 90% of its 8 tills' full pace: 150 ÷ 15 → 10 min. The other 7 rows,
    // of 8 tills each, have no queue.
    const view = estimate(signals(hm(23, 10), 100_000, 40_000, {}, { "food-corner-a": { payments: [12, 18], queue: [150, 120] } }));
    const fc = view.zones["food-corner"];
    expect(fc.points?.find((p) => p.id === "food-corner-a")?.waitMin).toBe(10);
    expect(fc).toMatchObject({ bestWaitMin: 0, worstWaitMin: 10, waitMin: 1 }); // (10 × 8 + 0 × 56) ÷ 64 tills
    expect(view.zones.arena.points).toBeNull();
  });

  it("turns the visitors the app shows on their way into an estimate, by the app's share", () => {
    const view = estimate(signals(hm(23, 10), 100_000, 40_000, { "bar-2": { approaching: 80 } }));
    expect(view.zones["bar-2"].approaching).toBe(200);
  });

  it("lets a declaration by the organizer override the app for 10 minutes, and not a team's", () => {
    const byOrganizer = { level: 0.25, at: hm(23), by: "organizer" as const };
    const during = estimate(signals(hm(23, 5), 20_000, 8_000, { "central-stage": { app: 1_200, declared: byOrganizer } }));
    expect(during.zones["central-stage"]).toMatchObject({ load: 0.25, people: 2_000, source: "manual" }); // 25% of 8.000
    const after = estimate(signals(hm(23, 10), 20_000, 8_000, { "central-stage": { app: 1_200, declared: byOrganizer } }));
    expect(after.zones["central-stage"]).toMatchObject({ people: 3_000, source: "app" });
    const byTeam = estimate(signals(hm(23, 5), 20_000, 8_000, { "central-stage": { app: 1_200, declared: { ...byOrganizer, by: "team" } } }));
    expect(byTeam.zones["central-stage"]).toMatchObject({ people: 3_000, source: "app" });
    expect(byTeam.zones["central-stage"].declared?.level).toBe(0.25);
  });
});
