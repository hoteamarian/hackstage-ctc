/**
 * Where the points of service stand (docs/SIMULARE-REALISTA.md, faza B): nobody places stalls by hand. The points of
 * a zone go on a square grid around the zone's pin, POINT_SPACING_M apart, in the order of the zone's `pos`; a zone
 * with one point keeps it on the pin. Only arithmetic, no random numbers: the same positions on the server and in
 * every browser. The zone's radius grows to hold the grid (`servedRadiusM`).
 */
import { ZONES, type ZoneId } from "@/data/zones";
import { M_PER_PCT_X, M_PER_PCT_Y, zoneRadiusM } from "./geometry";

export const POINT_SPACING_M = 12;

export interface PointPlace {
  id: string;
  zoneId: ZoneId;
  /** Index of the zone in ZONES. */
  zone: number;
  x: number;
  y: number;
}

/** The grid's side for k points: the smallest n with n × n ≥ k. */
function side(k: number): number {
  let n = 1;
  while (n * n < k) n++;
  return n;
}

/** How far from the pin a zone's grid of k points reaches, in meters (its half-diagonal). */
export function gridReachM(k: number): number {
  if (k <= 1) return 0;
  const half = ((side(k) - 1) * POINT_SPACING_M) / 2;
  return Math.sqrt(2 * half * half);
}

/** A zone's radius: room for its people at 2 people/m², and for its points with a few meters around them. */
export function servedRadiusM(capacity: number, points: number): number {
  return Math.max(zoneRadiusM(capacity), points > 1 ? gridReachM(points) + 6 : 0);
}

/** Every point of every zone, in ZONES order, with its place on the map (percent of the map crop). */
export function placePoints(): PointPlace[] {
  const out: PointPlace[] = [];
  ZONES.forEach((z, zi) => {
    if (!("pos" in z)) return;
    const k = z.pos.length;
    const n = side(k);
    const offset = ((n - 1) * POINT_SPACING_M) / 2;
    z.pos.forEach((p, j) => {
      const col = j % n;
      const row = (j - col) / n;
      const dx = k === 1 ? 0 : col * POINT_SPACING_M - offset;
      const dy = k === 1 ? 0 : row * POINT_SPACING_M - offset;
      out.push({
        id: p.id,
        zoneId: z.id as ZoneId,
        zone: zi,
        x: Math.min(100, Math.max(0, z.x + dx / M_PER_PCT_X)),
        y: Math.min(100, Math.max(0, z.y + dy / M_PER_PCT_Y)),
      });
    });
  });
  return out;
}
