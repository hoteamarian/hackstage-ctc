/** The alerts on Live (src/night/alerts.ts): each rule appears at its threshold and after its duration, and goes. */
import { describe, expect, it } from "vitest";
import { hm, ZONES, type ZoneId } from "@/data/zones";
import type { MinuteRow, NightSide } from "@/night/history";
import { alerts, FULL_FOR_MIN, MAX_ALERTS, RISING_FOR } from "@/night/alerts";
import type { Intervention } from "@/store/festival";

const side = (): NightSide => {
  const zones = {} as NightSide["zones"];
  for (const z of ZONES) zones[z.id] = { load: 0.5, waitMin: null, queued: 0 };
  return { zones, gaveUp: 0, lostLei: 0, revenueLei: 0, served: 0, waitedMin: 0 };
};

/** A row where every zone is at 50% with no queue, except those given. */
function row(minute: number, over: Partial<Record<ZoneId, { load?: number; waitMin?: number | null }>> = {}): MinuteRow {
  const seen = {} as MinuteRow["seen"];
  for (const z of ZONES) seen[z.id] = { load: over[z.id]?.load ?? 0.5, waitMin: over[z.id]?.waitMin ?? null };
  return { minute, people: 20_000, seen, with: side(), without: side() };
}

const night = (minutes: number, at: (k: number) => Partial<Record<ZoneId, { load?: number; waitMin?: number | null }>>) =>
  Array.from({ length: minutes }, (_, k) => row(hm(22, 40) + k, at(k)));

const pont = (from: ZoneId, to: ZoneId): Intervention => ({
  id: `pont:${from}>${to}@1`,
  kind: "pont",
  from,
  to,
  destinations: [{ to, waitMin: 0, walkMin: 2, products: ["drink"] }],
  title: "",
  text: "",
  reason: "",
  points: 40,
  perk: null,
  catalogId: null,
  author: "template",
  status: "active",
  endReason: null,
  endedAt: null,
  startedAt: 0,
  endsAt: 99_999,
  sent: 0,
  accepted: 0,
  arrived: 0,
  pointsGiven: 0,
  promisedMin: 0,
  waitedMin: 0,
});

describe("alerts", () => {
  it("tells a zone full only after it stayed over 85% for 5 minutes, and stops when it falls under", () => {
    const four = night(10, (k) => (k >= 6 ? { "food-corner": { load: 0.9 } } : {}));
    expect(alerts(four, []).some((a) => a.kind === "full")).toBe(false);
    const five = night(10, (k) => (k >= 5 ? { "food-corner": { load: 0.9 } } : {}));
    expect(alerts(five, [])).toContainEqual(expect.objectContaining({ kind: "full", zone: "food-corner", title: `Food Corner peste 85% în ultimele ${FULL_FOR_MIN} min` }));
    const fell = [...five, row(hm(22, 50), { "food-corner": { load: 0.8 } })];
    expect(alerts(fell, []).some((a) => a.kind === "full")).toBe(false);
  });

  it("tells a long queue that keeps rising, with where it came from", () => {
    const rising = night(6, (k) => ({ beraria: { waitMin: [5, 8, 12, 16, 20, 25][k] } }));
    expect(alerts(rising, [])).toContainEqual(expect.objectContaining({ kind: "rising", zone: "beraria", title: `Coada la Berăria NIBIRU: 12 → 25 min în ultimele ${RISING_FOR} min` }));
    const flat = night(6, (k) => ({ beraria: { waitMin: [5, 8, 20, 25, 25, 25][k] } }));
    expect(alerts(flat, []).some((a) => a.kind === "rising")).toBe(false);
  });

  it("tells an almost empty stage while a set plays there", () => {
    const rows = night(25, (k) => (k >= 21 ? { "central-stage": { load: 0.09 } } : {}));
    expect(rows.at(-1)!.minute).toBe(hm(23, 4));
    expect(alerts(rows, [])).toContainEqual(expect.objectContaining({ kind: "empty-set", zone: "central-stage", title: "NIBIRU Central Stage goală (9%) cât cântă Trupa Apogeu" }));
  });

  it("says what NIBIRU does at the zone, or that nothing runs there", () => {
    const rows = night(10, (k) => (k >= 5 ? { "food-corner": { load: 0.9 }, beraria: { load: 0.95 } } : {}));
    const found = alerts(rows, [pont("food-corner", "bar-2")]);
    expect(found.find((a) => a.zone === "food-corner")?.action).toBe("Pont activ spre Bar Central");
    expect(found.find((a) => a.zone === "beraria")?.action).toBe("Nicio intervenție");
  });

  it("shows at most four", () => {
    const rows = night(10, (k) => (k >= 5 ? Object.fromEntries(ZONES.map((z) => [z.id, { load: 0.95 }])) : {}));
    expect(alerts(rows, [])).toHaveLength(MAX_ALERTS);
  });
});
