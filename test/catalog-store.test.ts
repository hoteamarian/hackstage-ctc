import { afterEach, describe, expect, it } from "vitest";
import {
  DEMO_CATALOG,
  deleteSponsor,
  getCatalog,
  resetCatalog,
  setHunt,
  upsertSponsor,
  validateHunt,
  validateMission,
  validateSponsor,
} from "@/components/catalog/catalog-store";

describe("catalog-store validation", () => {
  afterEach(() => {
    resetCatalog();
  });

  it("validates the entire DEMO_CATALOG with zero errors", () => {
    for (const sponsor of DEMO_CATALOG.sponsors) {
      expect(validateSponsor(sponsor, DEMO_CATALOG.sponsors)).toEqual([]);
    }
    for (const mission of DEMO_CATALOG.missions) {
      expect(validateMission(mission, DEMO_CATALOG.sponsors)).toEqual([]);
    }
    expect(validateHunt(DEMO_CATALOG.hunt, DEMO_CATALOG.sponsors)).toEqual([]);
  });

  it("reports exact error messages for invalid sponsor fields", () => {
    const base = DEMO_CATALOG.sponsors[0]!;
    const fresh = { ...base, id: "s-test", short: "TT" };

    expect(validateSponsor({ ...fresh, name: "A" }, DEMO_CATALOG.sponsors)).toContain(
      "Numele are între 2 și 30 de caractere",
    );
    expect(validateSponsor({ ...fresh, short: "ab" }, DEMO_CATALOG.sponsors)).toContain(
      "Prescurtarea are 1–2 litere mari",
    );
    expect(validateSponsor({ ...fresh, short: base.short }, DEMO_CATALOG.sponsors)).toContain(
      "Prescurtarea e deja folosită",
    );
    expect(
      validateSponsor({ ...fresh, tagline: "x".repeat(61) }, DEMO_CATALOG.sponsors),
    ).toContain("Descrierea scurtă are cel mult 60 de caractere");
    expect(
      validateSponsor({ ...fresh, standPlaceId: "inexistent" }, DEMO_CATALOG.sponsors),
    ).toContain("Locul standului nu există pe hartă");
  });

  it("reports exact error messages for invalid mission fields", () => {
    const base = DEMO_CATALOG.missions[0]!;

    expect(validateMission({ ...base, title: "AB" }, DEMO_CATALOG.sponsors)).toContain(
      "Titlul are între 3 și 60 de caractere",
    );
    expect(validateMission({ ...base, sponsorId: "missing" }, DEMO_CATALOG.sponsors)).toContain(
      "Alege un sponsor",
    );
    expect(validateMission({ ...base, placeId: "missing" }, DEMO_CATALOG.sponsors)).toContain(
      "Alege un loc de pe hartă",
    );
    expect(validateMission({ ...base, coins: 1001 }, DEMO_CATALOG.sponsors)).toContain(
      "Recompensa e între 0 și 1.000 Beach, Coins!",
    );
    expect(validateMission({ ...base, description: "" }, DEMO_CATALOG.sponsors)).toEqual([]);
    expect(validateMission({ ...base, description: "x".repeat(201) }, DEMO_CATALOG.sponsors)).toContain(
      "Descrierea are cel mult 200 de caractere",
    );
    expect(validateMission({ ...base, window: "" }, DEMO_CATALOG.sponsors)).toContain(
      "Intervalul are cel mult 30 de caractere",
    );
    expect(validateMission({ ...base, voucher: "ab" }, DEMO_CATALOG.sponsors)).toContain(
      "Voucher-ul are între 3 și 60 de caractere",
    );
  });

  it("reports exact error messages for invalid hunt fields and steps", () => {
    const base = DEMO_CATALOG.hunt;

    expect(validateHunt({ ...base, title: "AB" }, DEMO_CATALOG.sponsors)).toContain(
      "Titlul are între 3 și 40 de caractere",
    );
    expect(validateHunt({ ...base, sponsorId: "missing" }, DEMO_CATALOG.sponsors)).toContain(
      "Alege un sponsor",
    );
    expect(validateHunt({ ...base, coins: -1 }, DEMO_CATALOG.sponsors)).toContain(
      "Recompensa e între 0 și 1.000 Beach, Coins!",
    );
    expect(validateHunt({ ...base, hintCost: 201 }, DEMO_CATALOG.sponsors)).toContain(
      "Indiciul costă între 0 și 200 Beach, Coins!",
    );
    expect(validateHunt({ ...base, voucher: "ab" }, DEMO_CATALOG.sponsors)).toContain(
      "Voucher-ul are între 3 și 60 de caractere",
    );
    expect(
      validateHunt({ ...base, steps: base.steps.slice(0, 1) }, DEMO_CATALOG.sponsors),
    ).toContain("Hunt-ul are între 2 și 8 pași");

    const badSteps = base.steps.map((step, index) => {
      if (index === 0) return { ...step, clue: "scurt", radiusM: 30 };
      if (index === 1) return { ...step, placeId: "loc-inexistent" };
      return step;
    });
    const stepErrors = validateHunt({ ...base, steps: badSteps }, DEMO_CATALOG.sponsors);
    expect(stepErrors).toContain("Pasul 1: indiciul are între 10 și 200 de caractere");
    expect(stepErrors).toContain("Pasul 1: raza e între 40 și 200 m");
    expect(stepErrors).toContain("Pasul 2: alege un loc de pe hartă");
  });

  it("protects NIBIRU, sponsors with missions, and hunt sponsor from deletion", () => {
    expect(deleteSponsor("nibiru")).toEqual({
      ok: false,
      reason: "NIBIRU nu se poate șterge.",
    });

    expect(deleteSponsor("orbit")).toEqual({
      ok: false,
      reason: "Sponsorul are misiuni. Mută-le sau șterge-le întâi.",
    });

    const freshSponsor = {
      ...DEMO_CATALOG.sponsors[0]!,
      id: "s-hunt-only",
      name: "Sponsor Hunt",
      short: "SH",
    };
    upsertSponsor(freshSponsor);
    setHunt({ ...DEMO_CATALOG.hunt, sponsorId: freshSponsor.id });

    expect(deleteSponsor(freshSponsor.id)).toEqual({
      ok: false,
      reason: "Sponsorul e la treasure hunt.",
    });

    setHunt(DEMO_CATALOG.hunt);
    expect(deleteSponsor(freshSponsor.id)).toEqual({ ok: true });
    expect(getCatalog().sponsors.some((s) => s.id === freshSponsor.id)).toBe(false);
  });
});
