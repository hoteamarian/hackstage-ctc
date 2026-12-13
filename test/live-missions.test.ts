import { describe, expect, it } from "vitest";
import {
  clock,
  fansLabel,
  liveFacts,
  liveMissionOf,
  nextLoadState,
  toCoins,
} from "@/components/missions/live-missions";
import type { Intervention } from "@/store/festival";

function makeIntervention(overrides: Partial<Intervention> = {}): Intervention {
  return {
    id: "int-1",
    kind: "quest",
    from: null,
    sources: [],
    to: "central-stage",
    destinations: [],
    fromWaitMin: 0,
    title: "Quest la NIBIRU Central Stage",
    text: "Primești 185 de puncte dacă ajungi în 15 min.",
    reason: "Echilibrează scena",
    points: 185,
    perk: "Loc în față",
    catalogId: null,
    author: "template",
    status: "active",
    endReason: null,
    endedAt: null,
    startedAt: 1395,
    endsAt: 1410,
    sent: 100,
    accepted: 20,
    arrived: 5,
    pointsGiven: 0,
    promisedMin: 0,
    waitedMin: 0,
    ...overrides,
  };
}

describe("nextLoadState", () => {
  it("applies bonus hysteresis thresholds", () => {
    expect(nextLoadState("normal", 0.25)).toBe("bonus");
    expect(nextLoadState("bonus", 0.32)).toBe("bonus");
    expect(nextLoadState("bonus", 0.4)).toBe("normal");
  });

  it("applies full hysteresis thresholds", () => {
    expect(nextLoadState("normal", 0.9)).toBe("full");
    expect(nextLoadState("full", 0.8)).toBe("full");
    expect(nextLoadState("full", 0.7)).toBe("normal");
  });

  it("returns normal when load is undefined", () => {
    expect(nextLoadState("bonus", undefined)).toBe("normal");
    expect(nextLoadState("full", undefined)).toBe("normal");
  });
});

describe("clock", () => {
  it("formats festival minutes into 24h HH:MM", () => {
    expect(clock(1410)).toBe("23:30");
    expect(clock(1470)).toBe("00:30");
  });
});

describe("toCoins", () => {
  it("replaces puncte phrases with Beach, Coins!", () => {
    expect(toCoins("Primești 185 de puncte după check-in")).toContain("185 Beach, Coins!");
    expect(toCoins("Primești 48 puncte")).toBe("Primești 48 Beach, Coins!");
  });
});

describe("liveMissionOf", () => {
  it("converts an active quest to central-stage into a nibiru GPS mission", () => {
    const m = liveMissionOf(makeIntervention());
    expect(m).not.toBeNull();
    expect(m).toMatchObject({
      id: "live-int-1",
      sponsorId: "nibiru",
      placeId: "central-stage",
      validation: "gps",
      coins: 185,
      window: "până la 23:30",
      voucher: null,
      adultOnly: false,
    });
    expect(m?.description).toContain("185 Beach, Coins!");
  });

  it("maps sponsor-1 quests to the orbit sponsor", () => {
    const m = liveMissionOf(
      makeIntervention({
        id: "int-2",
        kind: "quest",
        from: null,
        to: "sponsor-1",
        title: "Pauză la Kosmo Cola",
        text: "Primești 40 puncte",
        points: 40,
      }),
    );
    expect(m?.sponsorId).toBe("orbit");
    expect(m?.coins).toBe(40);
    expect(m?.description).toBe("Primești 40 Beach, Coins!");
  });

  it("returns null for active ponts with a destination", () => {
    expect(
      liveMissionOf(
        makeIntervention({
          id: "int-pont",
          kind: "pont",
          from: "food-corner",
          to: "bar-1",
        }),
      ),
    ).toBeNull();
  });

  it("returns null for a quest without a destination or non-active interventions", () => {
    expect(
      liveMissionOf(makeIntervention({ to: null })),
    ).toBeNull();
    expect(
      liveMissionOf(makeIntervention({ status: "done" })),
    ).toBeNull();
  });
});

describe("fansLabel", () => {
  it("says nothing at 0 and uses the Romanian singular, plural and 'de fani' forms", () => {
    expect(fansLabel(0)).toBeNull();
    expect(fansLabel(1)).toBe("Un fan a pornit");
    expect(fansLabel(7)).toBe("7 fani au pornit");
    expect(fansLabel(19)).toBe("19 fani au pornit");
    expect(fansLabel(20)).toBe("20 de fani au pornit");
    expect(fansLabel(34)).toBe("34 de fani au pornit");
    expect(fansLabel(101)).toBe("101 fani au pornit");
    expect(fansLabel(120)).toBe("120 de fani au pornit");
  });
});

describe("liveFacts", () => {
  it("puts the occupancy and the fans on one line, leaving out what is missing", () => {
    expect(liveFacts({ loadPct: 15, accepted: 12 })).toBe("Ocupare: 15%. 12 fani au pornit");
    expect(liveFacts({ loadPct: 15, accepted: 0 })).toBe("Ocupare: 15%");
    expect(liveFacts({ loadPct: null, accepted: 1 })).toBe("Un fan a pornit");
    expect(liveFacts({ loadPct: null, accepted: 0 })).toBeNull();
  });
});
