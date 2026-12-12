import { describe, expect, it } from "vitest";
import type { MapPinsFile } from "@/data/map";
import { MAP_CATALOG } from "@/data/map-catalog";
import pinsFile from "@/data/map-pins.json";
import { hasQueueSensor, SCHEDULE, ZONES } from "@/data/zones";

describe("zones (the contract with Sebi)", () => {
  it("has the 17 simulated zones, with unique ids from Sebi's map catalog", () => {
    expect(ZONES).toHaveLength(17);
    expect(new Set(ZONES.map((z) => z.id)).size).toBe(17);
    const catalog = new Map(MAP_CATALOG.map((c) => [c.id, c]));
    for (const z of ZONES) {
      expect(catalog.has(z.id), z.id).toBe(true);
      expect(catalog.get(z.id)?.name).toBe(z.name);
    }
  });

  it("is exactly the locations Sebi's catalog marks as simulated, each at its pin", () => {
    const simulated = MAP_CATALOG.filter((c) => c.zone).map((c) => c.id);
    expect([...simulated].sort()).toEqual(ZONES.map((z) => z.id).sort());
    const pins = new Map((pinsFile as MapPinsFile).pins.map((p) => [p.id, p]));
    for (const z of ZONES) expect({ x: z.x, y: z.y }, z.id).toEqual({ x: pins.get(z.id)?.x, y: pins.get(z.id)?.y });
  });

  it("places every zone on the map, with room for people", () => {
    for (const z of ZONES) {
      expect(z.x, z.id).toBeGreaterThanOrEqual(0);
      expect(z.x, z.id).toBeLessThanOrEqual(100);
      expect(z.y, z.id).toBeGreaterThanOrEqual(0);
      expect(z.y, z.id).toBeLessThanOrEqual(100);
      expect(z.capacity, z.id).toBeGreaterThan(0);
    }
  });

  it("has tills at the bars, Food Corner and the sponsors, and nowhere else", () => {
    for (const z of ZONES) {
      const sells = z.kind === "bar" || z.kind === "food" || z.kind === "sponsor";
      expect(Boolean("pos" in z && z.pos?.length), z.id).toBe(sells);
    }
    expect(ZONES.filter(hasQueueSensor).map((z) => z.id)).toEqual(["beraria", "food-corner", "bar-1", "bar-2", "bar-3", "bar-4"]);
  });

  it("schedules only stages and The Fool, each slot ending after it starts", () => {
    for (const s of SCHEDULE) {
      expect(s.end).toBeGreaterThan(s.start);
      expect(["arena", "central-stage", "the-fool"]).toContain(s.zoneId);
    }
  });
});
