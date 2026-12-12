/** The catalog of quests and offers (docs/FAZA-3.md): every row fits its zone, so Sebi's rows cannot break the engine. */
import { describe, expect, it } from "vitest";
import { CATALOG } from "@/data/quests";
import { ZONE_BY_ID, ZONES } from "@/data/zones";

const sellsSomething = (id: (typeof ZONES)[number]["id"]) => {
  const z = ZONE_BY_ID[id];
  return !!z.pos && z.pos.some((p) => p.sells.length > 0);
};

describe("catalog of quests and offers", () => {
  it("has unique ids and real zones", () => {
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
    for (const e of CATALOG) expect(ZONE_BY_ID[e.zoneId], e.id).toBeDefined();
  });

  it("puts each kind where it belongs", () => {
    for (const e of CATALOG) {
      const z = ZONE_BY_ID[e.zoneId];
      if (e.kind === "stage") expect(z.kind, e.id).toBe("stage");
      if (e.kind === "activation") expect(sellsSomething(e.zoneId), e.id).toBe(false);
      if (e.kind === "offer") {
        expect(sellsSomething(e.zoneId), e.id).toBe(true);
        expect(e.perk, e.id).not.toBeNull();
      }
    }
  });

  it("keeps the template texts short, with the points where a quest promises them", () => {
    for (const e of CATALOG) {
      expect(e.title.length, e.id).toBeLessThanOrEqual(60);
      expect(e.text.length, e.id).toBeLessThanOrEqual(160);
      if (e.kind !== "offer") expect(e.text, e.id).toContain("{puncte}");
    }
  });

  it("has a valid time window", () => {
    for (const e of CATALOG) {
      if (typeof e.when === "object") expect(e.when.to, e.id).toBeGreaterThan(e.when.from);
      else expect(["during-set", "always"]).toContain(e.when);
    }
  });
});
