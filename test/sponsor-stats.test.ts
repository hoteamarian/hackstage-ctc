import { describe, expect, it } from "vitest";
import { DEMO_CATALOG, type Catalog } from "@/components/catalog/catalog-store";
import { sponsorStats } from "@/components/organizer/content/sponsor-stats";

describe("sponsorStats", () => {
  it("counts total/active missions, completed missions, and coins given", () => {
    const sponsor = DEMO_CATALOG.sponsors.find((s) => s.id === "orbit")!;
    const out = sponsorStats({
      sponsor,
      catalog: DEMO_CATALOG,
      minute: 1300, // 21:40 -> orbit-refill active, orbit-dance (22:00-23:00) upcoming
      zones: { "sponsor-1": { people: 42.4 } },
      statuses: { "orbit-refill": "done" },
      huntFinished: false,
    });

    expect(out).toEqual({
      missions: 2,
      activeNow: 1,
      atStand: 42,
      done: 1,
      coinsGiven: 40,
    });
  });

  it("includes finished hunt in done and coinsGiven for the hunt sponsor", () => {
    const huntSponsor = DEMO_CATALOG.sponsors.find(
      (s) => s.id === DEMO_CATALOG.hunt.sponsorId,
    )!;
    const emptyMissionsCatalog: Catalog = {
      ...DEMO_CATALOG,
      missions: [],
    };

    const out = sponsorStats({
      sponsor: huntSponsor,
      catalog: emptyMissionsCatalog,
      minute: 1360,
      zones: { "sponsor-3": { people: 18 } },
      statuses: {},
      huntFinished: true,
    });

    expect(out).toEqual({
      missions: 0,
      activeNow: 0,
      atStand: 18,
      done: 1,
      coinsGiven: DEMO_CATALOG.hunt.coins,
    });
  });

  it("returns atStand null when stand is missing from simulated zones", () => {
    const sponsor = {
      ...DEMO_CATALOG.sponsors[0]!,
      standPlaceId: "roata",
    };

    const out = sponsorStats({
      sponsor,
      catalog: DEMO_CATALOG,
      minute: 1360,
      zones: {},
      statuses: {},
      huntFinished: false,
    });

    expect(out.atStand).toBeNull();
  });
});
