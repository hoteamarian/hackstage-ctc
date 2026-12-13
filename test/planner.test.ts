/** The planner on hand-made estimates (docs/SCENARIU-CONCERT.md): the pont for the Arena's queues, the sponsors' quests. */
import { describe, expect, it } from "vitest";
import { hm, ZONE_BY_ID, ZONES, type ZoneId } from "@/data/zones";
import { arenaPont, crowdedZones, destinationRoom, fillUpTo, gainAt, maxWaitAt, plan, servedPerMin, sponsorQuests, STAND_QUESTS, stopReason, type PlanInput } from "@/quests/planner";
import * as R from "@/quests/rules";
import { templateFor } from "@/quests/templates";
import type { FestivalSnapshot, ZoneState } from "@/store/festival";

const hasCamera = (z: (typeof ZONES)[number]) => z.kind === "bar" || z.kind === "food";

const quiet = (z: (typeof ZONES)[number]): ZoneState => ({
  people: Math.round(z.capacity * 0.2),
  load: 0.2,
  waitMin: hasCamera(z) ? 0 : null,
  bestWaitMin: hasCamera(z) ? 0 : null,
  worstWaitMin: hasCamera(z) ? 0 : null,
  points: "pos" in z && hasCamera(z) ? z.pos.map((p) => ({ id: p.id, name: p.name, tills: p.tills, sells: [...p.sells], queued: 0, waitMin: 0 })) : null,
  approaching: 0,
  source: "app",
  updatedAt: hm(22, 20),
  declared: null,
});

/** A zone's wait, given on its own, is every point's wait too, with the queue that makes it. */
function withWait(z: ZoneState, change: Partial<ZoneState> | undefined): ZoneState {
  const next = { ...z, ...change };
  const w = change?.waitMin;
  if (w === undefined || w === null || !next.points) return next;
  return { ...next, bestWaitMin: w, worstWaitMin: w, points: next.points.map((p) => ({ ...p, waitMin: w, queued: Math.round(w * p.tills * 1.25) })) };
}

function view(changes: Partial<Record<ZoneId, Partial<ZoneState>>>): FestivalSnapshot {
  const zones = Object.fromEntries(ZONES.map((z) => [z.id, withWait(quiet(z), changes[z.id])])) as Record<ZoneId, ZoneState>;
  return { minute: hm(22, 20), people: 40_000, zones, interventions: [] };
}

/** The queues by the Arena at `wait` minutes. */
const arenaQueues = (wait: number) => Object.fromEntries(R.ARENA_BARS.map((z) => [z, { waitMin: wait }])) as Partial<Record<ZoneId, Partial<ZoneState>>>;

const input = (v: FestivalSnapshot, extra: Partial<PlanInput> = {}): PlanInput => ({ minute: v.minute, view: v, active: [], ...extra });

describe("planner: the pont for the queues by the Arena", () => {
  it("starts only when a queue by the Arena reaches HOT_WAIT_MIN", () => {
    expect(arenaPont(input(view(arenaQueues(R.HOT_WAIT_MIN - 1))))).toBeNull();
    expect(arenaPont(input(view(arenaQueues(R.HOT_WAIT_MIN))))).not.toBeNull();
  });

  it("reaches every queue by the Arena, names the longest, and sends to the quickest places that sell drinks", () => {
    const pont = arenaPont(input(view({ ...arenaQueues(30), "bar-9": { waitMin: 41 } })))!;
    expect(pont.kind).toBe("pont");
    expect(pont.sources).toEqual([...R.ARENA_BARS]);
    expect(pont.from).toBe("bar-9");
    expect(pont.longestWaitMin).toBe(41);
    expect(pont.destinations.length).toBeGreaterThanOrEqual(1);
    expect(pont.destinations.length).toBeLessThanOrEqual(R.MAX_DESTINATIONS);
    expect(pont.to).toBe(pont.destinations[0].to);
    const v = view({ ...arenaQueues(30), "bar-9": { waitMin: 41 } });
    for (const d of pont.destinations) {
      expect(ZONE_BY_ID[d.to].pos?.some((p) => p.sells.includes("drink"))).toBe(true);
      expect(d.waitMin).toBeLessThanOrEqual(maxWaitAt(d.to, v));
      expect(d.gainMin).toBeGreaterThanOrEqual(R.PONT_MIN_GAIN_MIN);
      expect(d.maxAccepted).toBeGreaterThan(0);
    }
    // The biggest gain first; the points follow it, within their range.
    const gains = pont.destinations.map((d) => d.gainMin);
    expect(gains).toEqual([...gains].sort((a, b) => b - a));
    expect(pont.points).toBe(Math.round(Math.min(R.PONT_POINTS[1], R.PONT_POINTS[0] + gains[0])));
    expect(pont.maxAccepted).toBe(pont.destinations.reduce((n, d) => n + d.maxAccepted, 0));
  });

  it("sends to a bar by the Arena whose total time is short, and still reaches every queue there", () => {
    const pont = arenaPont(input(view({ ...arenaQueues(30), "bar-6": { waitMin: 40 }, "bar-5": { waitMin: 2 } })))!;
    expect(pont.destinations.map((d) => d.to)).toContain("bar-5");
    expect(pont.sources).toEqual([...R.ARENA_BARS]);
  });

  it("ranks by the total time, not by the queue: a nearby queue of 6 minutes before a far one of none", () => {
    // Bar Arena 2 (bar-5) stands among the queues; Bar Intrare (bar-4) is far, and so is the walk back to the concert.
    const v = view({ ...arenaQueues(30), "bar-5": { waitMin: 6 }, "bar-4": { waitMin: 0 } });
    expect(gainAt("bar-5", 6, v)).toBeGreaterThan(gainAt("bar-4", 0, v));
    const to = arenaPont(input(v))!.destinations.map((d) => d.to);
    expect(to).toContain("bar-5");
    if (to.includes("bar-4")) expect(to.indexOf("bar-5")).toBeLessThan(to.indexOf("bar-4"));
  });

  it("counts the walk back to the concert: the same queue saves less at a place further from the Arena", () => {
    const pont = arenaPont(input(view(arenaQueues(40))))!;
    const back = pont.destinations.map((d) => 40 - d.walkMin - d.waitMin - d.gainMin);
    for (const b of back) expect(b).toBeGreaterThanOrEqual(0);
    // The places with room stand north of the bars, away from the stage: the walk back adds minutes.
    expect(Math.max(...back)).toBeGreaterThan(1);
  });

  it("skips a place whose total time no longer saves PONT_MIN_GAIN_MIN, and makes no pont when nothing has room", () => {
    const v = view(arenaQueues(30));
    const first = arenaPont(input(v))!.destinations[0].to;
    const again = arenaPont(input(view({ ...arenaQueues(30), [first]: { waitMin: Math.ceil(Math.max(maxWaitAt(first, v), fillUpTo(first, v))) + 1 } })))!;
    expect(again.destinations.map((d) => d.to)).not.toContain(first);
    const full = Object.fromEntries(ZONES.filter((z) => !R.ARENA_BARS.includes(z.id)).map((z) => [z.id, { waitMin: 20, load: 0.9 }]));
    expect(arenaPont(input(view({ ...full, ...arenaQueues(30) })))).toBeNull();
  });

  it("sizes a place's room by what its tills serve before its queue passes fillUpTo, less those on their way", () => {
    const v = view(arenaQueues(30));
    const cap = fillUpTo("bar-2", v);
    // While it saves PONT_MIN_GAIN_MIN, at least DEST_FULL_WAIT_MIN, never past HOT_WAIT_MIN.
    expect(cap).toBe(Math.min(R.HOT_WAIT_MIN, Math.max(R.DEST_FULL_WAIT_MIN, maxWaitAt("bar-2", v))));
    expect(fillUpTo("bar-2", view({}))).toBe(R.DEST_FULL_WAIT_MIN);
    expect(destinationRoom("bar-2", v, 0)).toBe(Math.floor(servedPerMin("bar-2") * cap));
    expect(destinationRoom("bar-2", v, 100)).toBe(Math.floor(servedPerMin("bar-2") * cap - 100));
    expect(destinationRoom("bar-2", v, 10_000)).toBe(0);
  });

  it("writes the template with the long queue, each place with its queue and walk, and the points", () => {
    const pont = arenaPont(input(view({ ...arenaQueues(30), "bar-9": { waitMin: 41 } })))!;
    const t = templateFor(pont);
    expect(t.variantId).toBe(pont.id);
    expect(t.title).toBe("Coadă de 41 min la barurile de lângă Arena");
    for (const d of pont.destinations) expect(t.text).toContain(`${ZONE_BY_ID[d.to].name}: `);
    expect(t.text).toContain(`${pont.points} de puncte`);
    expect(t.reason).toContain("Cozi lângă NIBIRU Arena: până la 41 min");
  });
});

describe("planner: quests to the partners' stands", () => {
  it("has one quest for each partner's stand, from Misiuni și hunt, open to everyone", () => {
    expect(STAND_QUESTS.map((m) => [m.placeId, m.id])).toEqual([
      ["sponsor-1", "orbit-refill"],
      ["sponsor-2", "nova-roata"],
      ["sponsor-3", "lunar-incarcare"],
    ]);
    for (const m of STAND_QUESTS) expect(m.adultOnly).toBe(false);
  });

  it("finds the crowded zones to move people from: not the stages, entrances, bars by the Arena or stands", () => {
    const busy = { load: R.QUEST_FROM_LOAD } as const;
    const v = view({ "food-corner": { load: 0.45 }, beraria: busy, arena: busy, "intrare-nord": busy, "bar-5": busy, "sponsor-1": busy, promenada: { load: R.QUEST_FROM_LOAD - 0.01 } });
    expect(crowdedZones(v)).toEqual(["food-corner", "beraria"]);
  });

  it("sends no quest while no zone is crowded: there is nobody to move", () => {
    expect(sponsorQuests(input(view({})))).toEqual([]);
  });

  it("proposes only partners' stands below QUEST_TARGET_MAX_LOAD, from the crowded zones", () => {
    const quests = sponsorQuests(input(view({ "food-corner": { load: 0.45 }, "sponsor-3": { load: R.QUEST_TARGET_MAX_LOAD } })));
    expect(quests.map((q) => q.to).sort()).toEqual(["sponsor-1", "sponsor-2"]);
    for (const q of quests) expect(q.sources).toEqual(["food-corner"]);
    for (const q of quests) {
      expect(ZONE_BY_ID[q.to!].kind).toBe("sponsor");
      expect(q.points).toBeGreaterThanOrEqual(R.QUEST_POINTS[0]);
      expect(q.points).toBeLessThanOrEqual(R.QUEST_POINTS[1]);
      expect(q.maxAccepted).toBe(Math.floor((R.QUEST_STOP_LOAD - 0.2) * ZONE_BY_ID[q.to!].capacity));
    }
  });

  it("writes the quest as its mission in Misiuni și hunt, its reason with the real thresholds", () => {
    const quest = sponsorQuests(input(view({ "food-corner": { load: 0.45 } }))).find((q) => q.to === "sponsor-1")!;
    const t = templateFor(quest);
    expect(t.title).toBe("Gustă noua Kosmo Cola Zero");
    expect(t.text).toBe("Iei o doză de Kosmo Cola Zero de la standul Kosmo Cola. După ce plătești, scanezi QR-ul de pe tejghea.");
    expect(quest.perk).toBe("A doua doză Kosmo Cola gratuită");
    expect(t.reason).toContain("ocupare 20%, sub pragul de 30%");
    expect(t.reason).toContain("Destinatari: cei din zonele aglomerate (peste 30%): Food Corner.");
    expect(t.reason).toContain("Se oprește la 70%");
  });
});

describe("planner: what to send now", () => {
  it("puts the pont first, then the quests; one pont at a time, one quest per stand", () => {
    const v = view({ ...arenaQueues(30), "food-corner": { load: 0.45 } });
    expect(plan(input(v)).map((x) => x.kind)).toEqual(["pont", "quest", "quest", "quest"]);
    const running = plan(input(v, { active: [{ kind: "pont", to: "bar-2" }, { kind: "quest", to: "sponsor-2" }] }));
    expect(running.map((x) => x.to).sort()).toEqual(["sponsor-1", "sponsor-3"]);
    const all = [{ kind: "quest" as const, to: "sponsor-1" as ZoneId }, { kind: "quest" as const, to: "sponsor-2" as ZoneId }, { kind: "quest" as const, to: "sponsor-3" as ZoneId }];
    expect(plan(input(v, { active: all })).map((x) => x.kind)).toEqual(["pont"]);
  });
});

describe("planner: when to stop", () => {
  const pont = { kind: "pont" as const, to: "bar-2" as ZoneId, destinations: [{ to: "bar-2" as ZoneId }, { to: "food-corner" as ZoneId }], endsAt: hm(22, 30) };

  it("stops at the end of its time", () => {
    expect(stopReason(pont, view(arenaQueues(30)), hm(22, 30))).toBe("a expirat");
    expect(stopReason(pont, view(arenaQueues(30)), hm(22, 29))).toBeNull();
  });

  it("stops a pont once every one of its places passed fillUpTo, not before, nor when the queues by the Arena shorten", () => {
    const full = R.HOT_WAIT_MIN + 1;
    expect(stopReason(pont, view({ ...arenaQueues(30), "bar-2": { waitMin: full } }), hm(22, 20))).toBeNull();
    expect(stopReason(pont, view(arenaQueues(8)), hm(22, 20))).toBeNull();
    const both = view({ ...arenaQueues(30), "bar-2": { waitMin: full }, "food-corner": { waitMin: full } });
    expect(stopReason(pont, both, hm(22, 20))).toBe("destinațiile s-au umplut");
  });

  it("stops a quest once its stand passed QUEST_STOP_LOAD", () => {
    const quest = { kind: "quest" as const, to: "sponsor-2" as ZoneId, destinations: [], endsAt: hm(23) };
    expect(stopReason(quest, view({ "sponsor-2": { load: 0.69 } }), hm(22, 20))).toBeNull();
    expect(stopReason(quest, view({ "sponsor-2": { load: R.QUEST_STOP_LOAD } }), hm(22, 20))).toBe("standul a ajuns la 70%");
  });
});
