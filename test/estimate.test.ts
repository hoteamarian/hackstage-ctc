/** The organizer's estimate on hand-made signals (docs/FAZA-2.md): each rule on its own. */
import { describe, expect, it } from "vitest";
import { hm, ZONES, type ZoneId } from "@/data/zones";
import type { Signals, ZoneSignals } from "@/sim/engine";
import { appShare, estimate, estimateWait, ratePerMin } from "@/sim/estimate";
import { APP_SHARE } from "@/sim/params";

const empty = (z: (typeof ZONES)[number]): ZoneSignals => ({
  payments: "pos" in z ? [] : null,
  queue: z.kind === "bar" || z.kind === "food" ? [0] : null,
  app: 0,
  declared: null,
  clues: 0,
});

function signals(minute: number, entered: number, appInside: number, zones: Partial<Record<ZoneId, Partial<ZoneSignals>>>): Signals {
  return {
    minute,
    entered,
    appInside,
    zones: Object.fromEntries(ZONES.map((z) => [z.id, { ...empty(z), ...zones[z.id] }])) as Record<ZoneId, ZoneSignals>,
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
  });

  it("measures the share of visitors the app sees from the gate scans", () => {
    expect(appShare({ entered: 10_000, appInside: 4_100 })).toBeCloseTo(0.41);
    expect(appShare({ entered: 0, appInside: 0 })).toBe(APP_SHARE);
  });

  it("counts everyone inside from the gate scans and each zone's crowd from the app", () => {
    const view = estimate(signals(hm(22), 20_000, 8_000, { arena: { app: 4_000 }, "food-corner": { app: 200, payments: [40, 50], queue: [300, 200] } }));
    expect(view.people).toBe(20_000);
    expect(view.zones.arena).toMatchObject({ people: 10_000, source: "app" });
    expect(view.zones.arena.load).toBeCloseTo(10_000 / 12_000);
    expect(view.zones["food-corner"]).toMatchObject({ people: 500, waitMin: 7, source: "app" }); // 300 waiting ÷ 45 a minute
  });

  it("lets a declaration by the organizer override the app for 10 minutes, and not a team's", () => {
    const byOrganizer = { level: 0.25, at: hm(23), by: "organizer" as const };
    const during = estimate(signals(hm(23, 5), 20_000, 8_000, { "central-stage": { app: 1_200, declared: byOrganizer } }));
    expect(during.zones["central-stage"]).toMatchObject({ load: 0.25, people: 1_000, source: "manual" });
    const after = estimate(signals(hm(23, 10), 20_000, 8_000, { "central-stage": { app: 1_200, declared: byOrganizer } }));
    expect(after.zones["central-stage"]).toMatchObject({ people: 3_000, source: "app" });
    const byTeam = estimate(signals(hm(23, 5), 20_000, 8_000, { "central-stage": { app: 1_200, declared: { ...byOrganizer, by: "team" } } }));
    expect(byTeam.zones["central-stage"]).toMatchObject({ people: 3_000, source: "app" });
    expect(byTeam.zones["central-stage"].declared?.level).toBe(0.25);
  });
});
