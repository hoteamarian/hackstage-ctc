/** Where the points of service stand (src/sim/points.ts): placed by code around the pins, never by hand. */
import { describe, expect, it } from "vitest";
import { POINTS, ZONES } from "@/data/zones";
import { distM } from "@/sim/geometry";
import { placePoints, POINT_SPACING_M, servedRadiusM } from "@/sim/points";

describe("points of service", () => {
  const places = placePoints();

  it("places every point, in the order of the zones' points, on the map", () => {
    expect(places.map((p) => p.id)).toEqual(POINTS.map((p) => p.id));
    for (const p of places) {
      expect(p.x, p.id).toBeGreaterThanOrEqual(0);
      expect(p.x, p.id).toBeLessThanOrEqual(100);
      expect(p.y, p.id).toBeGreaterThanOrEqual(0);
      expect(p.y, p.id).toBeLessThanOrEqual(100);
    }
  });

  it("keeps the points of a zone apart and inside the zone's radius; one point stands on the pin", () => {
    for (const z of ZONES) {
      if (!("pos" in z)) continue;
      const own = places.filter((p) => p.zoneId === z.id);
      const radius = servedRadiusM(z.capacity, own.length);
      for (const p of own) expect(distM(p.x, p.y, z.x, z.y), p.id).toBeLessThanOrEqual(radius);
      for (let a = 0; a < own.length; a++)
        for (let b = a + 1; b < own.length; b++) expect(distM(own[a].x, own[a].y, own[b].x, own[b].y), `${own[a].id} ${own[b].id}`).toBeGreaterThanOrEqual(POINT_SPACING_M - 0.01);
      if (own.length === 1) expect({ x: own[0].x, y: own[0].y }).toEqual({ x: z.x, y: z.y });
    }
  });

  it("puts them in the same places on every run", () => {
    expect(placePoints()).toEqual(places);
  });
});
