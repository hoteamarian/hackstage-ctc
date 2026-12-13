/** Which ponts and quests reach the fan where "Tu" stands (src/components/fan/fan-alerts.ts): the simulator's rules. */
import { describe, expect, it } from "vitest";
import { alertsFor, emptyMemory, inZone } from "@/components/fan/fan-alerts";
import { hm, ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { ARENA_BARS } from "@/quests/rules";
import { MESSAGE_COOLDOWN_MIN } from "@/sim/params";
import type { Intervention } from "@/store/festival";

const at = (id: ZoneId) => ({ x: ZONE_BY_ID[id].x, y: ZONE_BY_ID[id].y });

function intervention(kind: Intervention["kind"], id: string, extra: Partial<Intervention> = {}): Intervention {
  return {
    id,
    kind,
    from: kind === "pont" ? "bar-5" : null,
    sources: kind === "pont" ? [...ARENA_BARS] : ["food-corner"],
    to: kind === "pont" ? "food-corner" : "sponsor-2",
    destinations: kind === "pont" ? [{ to: "food-corner", waitMin: 0, walkMin: 3 }] : [],
    fromWaitMin: kind === "pont" ? 30 : 0,
    title: "",
    text: "",
    reason: "",
    points: 50,
    perk: null,
    catalogId: null,
    author: "template",
    status: "active",
    endReason: null,
    endedAt: null,
    startedAt: hm(22, 12),
    endsAt: hm(22, 22),
    sent: 0,
    accepted: 0,
    arrived: 0,
    pointsGiven: 0,
    promisedMin: 0,
    waitedMin: 0,
    ...extra,
  };
}

const pont = intervention("pont", "pont:a@1332");
const quest = intervention("quest", "quest:nova-roata@1334");

describe("ponts reaching the fan", () => {
  it("reaches the fan at a bar by the Arena, naming that bar, and not the fan away from them", () => {
    const near = alertsFor({ minute: hm(22, 12), interventions: [pont], you: at("bar-5") }, emptyMemory());
    expect(near.map((a) => [a.intervention.id, a.at])).toEqual([[pont.id, "bar-5"]]);
    expect(alertsFor({ minute: hm(22, 12), interventions: [pont], you: at("promenada") }, emptyMemory())).toEqual([]);
    // Food Corner stands within 100 m of the bars by the Arena, and is where the pont sends people: no pont there.
    expect(alertsFor({ minute: hm(22, 12), interventions: [pont], you: at("food-corner") }, emptyMemory())).toEqual([]);
  });

  it("comes once, and the next pont only MESSAGE_COOLDOWN_MIN later", () => {
    const memory = emptyMemory();
    const you = at("bar-7");
    expect(alertsFor({ minute: hm(22, 12), interventions: [pont], you }, memory)).toHaveLength(1);
    expect(alertsFor({ minute: hm(22, 13), interventions: [pont], you }, memory)).toEqual([]);
    const next = intervention("pont", "pont:b@1342");
    expect(alertsFor({ minute: hm(22, 22), interventions: [next], you }, memory)).toEqual([]);
    expect(alertsFor({ minute: hm(22, 12) + MESSAGE_COOLDOWN_MIN, interventions: [next], you }, memory)).toHaveLength(1);
  });

  it("reaches the fan who walks into the area of a pont already running", () => {
    const memory = emptyMemory();
    expect(alertsFor({ minute: hm(22, 14), interventions: [pont], you: at("promenada") }, memory)).toEqual([]);
    expect(alertsFor({ minute: hm(22, 15), interventions: [pont], you: at("terasa-arena") }, memory)).toHaveLength(1);
  });

  it("ignores what is no longer running", () => {
    const ended = { ...pont, status: "expired" as const };
    expect(alertsFor({ minute: hm(22, 30), interventions: [ended], you: at("bar-5") }, emptyMemory())).toEqual([]);
  });
});

describe("quests reaching the fan", () => {
  it("reaches the fan staying in one of its crowded zones, and not elsewhere", () => {
    expect(inZone(at("food-corner"), "food-corner")).toBe(true);
    const found = alertsFor({ minute: hm(22, 14), interventions: [quest], you: at("food-corner") }, emptyMemory());
    expect(found.map((a) => [a.intervention.id, a.at])).toEqual([[quest.id, "food-corner"]]);
    expect(alertsFor({ minute: hm(22, 14), interventions: [quest], you: at("promenada") }, emptyMemory())).toEqual([]);
  });

  it("does not reach the fan at a bar by the Arena while a pont runs there: they came for a drink", () => {
    const crowdedByArena = { ...quest, sources: ["terasa-arena" as ZoneId] };
    const found = alertsFor({ minute: hm(22, 14), interventions: [pont, crowdedByArena], you: at("terasa-arena") }, emptyMemory());
    expect(found.map((a) => a.intervention.kind)).toEqual(["pont"]);
  });

  it("reaches the fan near the bars by the Arena but not at one: at Food Corner, the quest and no pont", () => {
    const found = alertsFor({ minute: hm(22, 14), interventions: [pont, quest], you: at("food-corner") }, emptyMemory());
    expect(found.map((a) => a.intervention.kind)).toEqual(["quest"]);
  });

  it("comes at most once every MESSAGE_COOLDOWN_MIN, whatever the stand", () => {
    const memory = emptyMemory();
    const other = intervention("quest", "quest:lunar-incarcare@1336", { to: "sponsor-3" });
    const found = alertsFor({ minute: hm(22, 16), interventions: [quest, other], you: at("food-corner") }, memory);
    expect(found).toHaveLength(1);
    expect(alertsFor({ minute: hm(22, 17), interventions: [quest, other], you: at("food-corner") }, memory)).toEqual([]);
  });
});

describe("a night started over", () => {
  it("brings the same ponts and quests again", () => {
    const memory = emptyMemory();
    const you = at("bar-5");
    expect(alertsFor({ minute: hm(22, 12), interventions: [pont], you }, memory)).toHaveLength(1);
    expect(alertsFor({ minute: hm(22, 40), interventions: [pont], you }, memory)).toEqual([]);
    // "Revino la 22:10": the minute goes back, and the same pont (same id) comes again at 22:12.
    expect(alertsFor({ minute: hm(22, 10), interventions: [], you }, memory)).toEqual([]);
    expect(alertsFor({ minute: hm(22, 12), interventions: [pont], you }, memory)).toHaveLength(1);
  });
});
