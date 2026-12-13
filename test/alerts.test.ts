/** The alerts on Live (src/night/alerts.ts): long queues only, after QUEUE_FOR_MIN minutes, each with what NIBIRU does. */
import { describe, expect, it } from "vitest";
import { hm, ZONES, type ZoneId } from "@/data/zones";
import type { MinuteRow, NightSide } from "@/night/history";
import { alerts, MAX_ALERTS, QUEUE_FOR_MIN } from "@/night/alerts";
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
  return { minute, people: 40_000, seen, with: side(), without: side() };
}

const night = (minutes: number, at: (k: number) => Partial<Record<ZoneId, { load?: number; waitMin?: number | null }>>) =>
  Array.from({ length: minutes }, (_, k) => row(hm(22, 10) + k, at(k)));

const pont = (sources: ZoneId[], to: ZoneId[]): Intervention => ({
  id: `pont:${sources[0]}>${to.join("+")}@1`,
  kind: "pont",
  from: sources[0],
  sources,
  to: to[0],
  destinations: to.map((id) => ({ to: id, waitMin: 0, walkMin: 4 })),
  fromWaitMin: 30,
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
  it("tells a queue of 15 minutes or more once it lasted QUEUE_FOR_MIN minutes, and stops when it drops", () => {
    const short = night(6, (k) => (k >= 6 - QUEUE_FOR_MIN + 1 ? { "bar-7": { waitMin: 20 } } : {}));
    expect(alerts(short, [])).toEqual([]);
    const long = night(6, (k) => (k >= 6 - QUEUE_FOR_MIN ? { "bar-7": { waitMin: 15 + k } } : {}));
    expect(alerts(long, [])).toEqual([expect.objectContaining({ zone: "bar-7", title: "Coadă de 20 min la Bar Arena 4" })]);
    expect(alerts([...long, row(hm(22, 16), { "bar-7": { waitMin: 14 } })], [])).toEqual([]);
  });

  it("tells nothing about full zones or empty stages: only queues", () => {
    const rows = night(10, () => ({ "the-fool": { load: 1 }, arena: { load: 1 }, "central-stage": { load: 0.02 } }));
    expect(alerts(rows, [])).toEqual([]);
  });

  it("says where the pont sends the people of the queue, or that nothing runs there", () => {
    const rows = night(5, () => ({ "bar-7": { waitMin: 30 }, beraria: { waitMin: 18 } }));
    const found = alerts(rows, [pont(["terasa-arena", "bar-7"], ["bar-2", "food-corner"])]);
    expect(found.find((a) => a.zone === "bar-7")?.action).toBe("Pont activ: Bar Central, Food Corner");
    expect(found.find((a) => a.zone === "beraria")?.action).toBe("Nicio intervenție");
  });

  it("shows at most four, the longest first", () => {
    const ids: ZoneId[] = ["bar-5", "bar-6", "bar-7", "bar-8", "bar-9", "bar-10"];
    const rows = night(5, () => Object.fromEntries(ids.map((id, k) => [id, { waitMin: 20 + k }])));
    const found = alerts(rows, []);
    expect(found).toHaveLength(MAX_ALERTS);
    expect(found.map((a) => a.zone)).toEqual(["bar-10", "bar-9", "bar-8", "bar-7"]);
  });
});
