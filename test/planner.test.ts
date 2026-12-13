/** The planner on hand-made estimates (docs/FAZA-3.md, "Planificatorul"): each rule on its own. */
import { describe, expect, it } from "vitest";
import { hm, ZONES, type ZoneId } from "@/data/zones";
import { plan, queueGrowing, stopReason, type PlanInput } from "@/quests/planner";
import * as R from "@/quests/rules";
import { templateFor } from "@/quests/templates";
import type { FestivalSnapshot, ZoneState } from "@/store/festival";

const quiet = (z: (typeof ZONES)[number]): ZoneState => ({
  people: Math.round(z.capacity * 0.4),
  load: 0.4,
  waitMin: z.kind === "bar" || z.kind === "food" ? 0 : null,
  bestWaitMin: z.kind === "bar" || z.kind === "food" ? 0 : null,
  worstWaitMin: z.kind === "bar" || z.kind === "food" ? 0 : null,
  points:
    "pos" in z && (z.kind === "bar" || z.kind === "food")
      ? z.pos.map((p) => ({ id: p.id, name: p.name, tills: p.tills, sells: [...p.sells], queued: 0, waitMin: 0 }))
      : null,
  approaching: 0,
  source: "app",
  updatedAt: hm(23),
  declared: null,
});

/** A zone's wait, given on its own, is every point's wait too (the cameras agree). */
function withWait(z: ZoneState, change: Partial<ZoneState> | undefined): ZoneState {
  const next = { ...z, ...change };
  const w = change?.waitMin;
  if (w === undefined || w === null || !next.points) return next;
  return { ...next, bestWaitMin: w, worstWaitMin: w, points: next.points.map((p) => ({ ...p, waitMin: w })) };
}

function view(changes: Partial<Record<ZoneId, Partial<ZoneState>>>): FestivalSnapshot {
  const zones = Object.fromEntries(ZONES.map((z) => [z.id, withWait(quiet(z), changes[z.id])])) as Record<ZoneId, ZoneState>;
  if (changes["central-stage"] === undefined) zones["central-stage"] = { ...zones["central-stage"], load: 0.5, people: 2_000 };
  return { minute: hm(23, 4), people: 20_000, zones, interventions: [] };
}

const input = (v: FestivalSnapshot, extra: Partial<PlanInput> = {}): PlanInput => ({
  minute: v.minute,
  view: v,
  queues: {},
  active: [],
  recent: [],
  pointsLastHour: 0,
  share: 0.4,
  ...extra,
});

describe("planner: ponts", () => {
  it("sends a long queue to a place that sells the same and saves at least 10 minutes", () => {
    const variants = plan(input(view({ "bar-1": { waitMin: 35, load: 1 } }), { queues: { "bar-1": [600, 500, 400] } }));
    const pont = variants.find((v) => v.kind === "pont" && v.from === "bar-1");
    expect(pont).toBeDefined();
    expect(pont!.points).toBeGreaterThanOrEqual(R.PONT_POINTS[0]);
    expect(pont!.points).toBeLessThanOrEqual(R.PONT_POINTS[1]);
    expect(pont!.gainMin).toBeGreaterThanOrEqual(R.PONT_MIN_GAIN_MIN);
    expect(pont!.maxAccepted).toBeGreaterThan(0);
  });

  it("sends to several places at once, the best for food and for drinks first, and says what each sells", () => {
    // Food Corner sells food and drinks; a bar, only drinks. Everyone at Food Corner gets the message, and decides.
    const variants = plan(input(view({ "food-corner": { waitMin: 30, load: 1 } }), { queues: { "food-corner": [800, 700, 600] } }));
    const pont = variants.find((v) => v.kind === "pont" && v.from === "food-corner")!;
    expect(pont.destinations.length).toBeGreaterThanOrEqual(2);
    expect(pont.destinations.length).toBeLessThanOrEqual(R.MAX_DESTINATIONS);
    expect(pont.destinations.some((d) => d.products.includes("food"))).toBe(true);
    expect(pont.destinations.some((d) => d.products.includes("drink"))).toBe(true);
    for (const d of pont.destinations) expect(d.to.startsWith("bar-") ? d.products : d.products.length).toEqual(d.to.startsWith("bar-") ? ["drink"] : d.products.length);
    expect(pont.to).toBe(pont.destinations[0].to);
    const text = templateFor(pont);
    expect(text.title).toBe("Coadă lungă la Food Corner");
    for (const d of pont.destinations) expect(text.text).toContain(ZONES.find((z) => z.id === d.to)!.name);
    expect(text.text).toContain("Băuturi: ");
  });

  it("says what is there when its one destination sells only part of what the queue was for", () => {
    const variants = plan(input(view({ "food-corner": { waitMin: 30, load: 1 } }), { queues: { "food-corner": [800, 700, 600] } }));
    const pont = variants.find((v) => v.kind === "pont" && v.from === "food-corner")!;
    const bar = pont.destinations.find((d) => d.to.startsWith("bar-"))!;
    const one = { ...pont, to: bar.to, destinations: [bar], products: bar.products, toWaitMin: bar.waitMin };
    const text = templateFor(one);
    expect(text.title.startsWith("Băuturi:")).toBe(true);
    expect(text.text.startsWith("Pentru băuturi:")).toBe(true);
  });

  it("never sends people to a place that does not sell what the queue was for", () => {
    const variants = plan(input(view({ "bar-1": { waitMin: 35, load: 1 } }), { queues: { "bar-1": [600, 500, 400] } }));
    for (const v of variants.filter((v) => v.kind === "pont")) expect(["sponsor-2", "sponsor-3", "arena"]).not.toContain(v.to);
  });

  it("does not send people to a queue that is growing fast", () => {
    const queues = { "bar-1": [600, 500, 400], beraria: [300, 150, 20] };
    expect(queueGrowing("beraria", queues)).toBe(true);
    const variants = plan(input(view({ "bar-1": { waitMin: 35, load: 1 } }), { queues }));
    expect(variants.some((v) => v.to === "beraria")).toBe(false);
  });

  it("tells when the queue drops, when every other place is just as full", () => {
    const full: Partial<Record<ZoneId, Partial<ZoneState>>> = Object.fromEntries(
      ZONES.filter((z) => z.kind === "bar" || z.kind === "food").map((z) => [z.id, { waitMin: 28, load: 1 }]),
    );
    full["sponsor-1"] = { load: 1 };
    const falling = [500, 540, 580, 620, 660];
    const variants = plan(input(view(full), { queues: { "food-corner": falling } }));
    expect(variants.some((v) => v.kind === "pont")).toBe(false);
    const later = variants.find((v) => v.kind === "pont-timp" && v.from === "food-corner");
    expect(later?.forecastAt).toBeGreaterThan(hm(23, 4));
  });
});

describe("planner: quests", () => {
  it("proposes the catalog's quest for an almost empty stage while a set plays", () => {
    const v = view({ "central-stage": { load: 0.1, people: 400 } });
    const quest = plan(input({ ...v, minute: hm(23, 10) })).find((x) => x.kind === "quest");
    expect(quest).toMatchObject({ to: "central-stage", catalogId: "central-artist-nou", perk: "Loc în primele rânduri" });
    expect(quest!.points).toBeGreaterThanOrEqual(R.QUEST_POINTS[0]);
    expect(quest!.points).toBeLessThanOrEqual(R.QUEST_POINTS[1]);
  });

  it("writes the quest's template with the set playing, and its reason as data with the real thresholds", () => {
    const v = view({ "central-stage": { load: 0.13, people: 520 } });
    const quest = plan(input({ ...v, minute: hm(23, 10) })).find((x) => x.kind === "quest")!;
    const text = templateFor(quest);
    expect(text.title).toBe("Trupa Apogeu cântă la Central Stage până la 00:30");
    expect(text.text).not.toMatch(/\{\w+\}/);
    expect(text.reason).toBe(
      `Ocupare 13%, sub pragul de ${Math.round(R.QUEST_TARGET_MAX_LOAD * 100)}%. Destinatari: fanii care se plimbă sau stau la scene și experiențe, pe o rază de 350 m. Se oprește la ${Math.round(R.QUEST_STOP_LOAD * 100)}%.`,
    );
  });

  it("does not propose it when no set plays there, or when the stage is not empty", () => {
    const empty = view({ "central-stage": { load: 0.1, people: 400 } });
    expect(plan(input({ ...empty, minute: hm(22, 30) })).some((x) => x.kind === "quest")).toBe(false);
    const busy = view({ "central-stage": { load: 0.5, people: 2_000 } });
    expect(plan(input({ ...busy, minute: hm(23, 10) })).some((x) => x.kind === "quest")).toBe(false);
  });
});

describe("planner: limits", () => {
  const crowded = view({ "bar-1": { waitMin: 35, load: 1 }, "central-stage": { load: 0.1, people: 400 } });
  const base = input({ ...crowded, minute: hm(23, 10) }, { queues: { "bar-1": [600, 500, 400] } });

  it("proposes nothing with MAX_ACTIVE running", () => {
    const active = Array.from({ length: R.MAX_ACTIVE }, () => ({ kind: "quest" as const, from: null, to: "parc-distractii" as ZoneId }));
    expect(plan({ ...base, active })).toEqual([]);
  });

  it("leaves alone a zone with one running, or one that ended a moment ago", () => {
    const busy = [{ kind: "quest" as const, from: null, to: "central-stage" as ZoneId }];
    expect(plan({ ...base, active: busy }).some((v) => v.to === "central-stage")).toBe(false);
    expect(plan({ ...base, recent: busy }).some((v) => v.to === "central-stage")).toBe(false);
  });

  it("keeps within the hourly budget of points", () => {
    expect(plan({ ...base, pointsLastHour: R.POINTS_PER_HOUR })).toEqual([]);
  });
});

describe("planner: stopping", () => {
  const pont = { kind: "pont" as const, from: "bar-1" as ZoneId, to: "beraria" as ZoneId, startedAt: hm(23), endsAt: hm(23, 15) };

  it("stops at the end of its time, or when its target fills", () => {
    expect(stopReason(pont, view({}), hm(23, 15))).toBe("a expirat");
    const quest = { kind: "quest" as const, from: null, to: "central-stage" as ZoneId, startedAt: hm(23), endsAt: hm(23, 30) };
    expect(stopReason(quest, view({ "central-stage": { load: 0.75 } }), hm(23, 10))).toBe("destinația a ajuns la 70%");
  });

  it("does not flicker: balanced queues stop a pont only after it has run a while", () => {
    const balanced = view({ "bar-1": { waitMin: 5 } });
    expect(stopReason(pont, balanced, hm(23, 2))).toBeNull();
    expect(stopReason(pont, balanced, hm(23, R.MIN_ACTIVE_MIN))).toBe(`câștigul a scăzut sub ${R.PONT_STOP_GAIN_MIN} min`);
  });
});
