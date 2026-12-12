/**
 * Positions are in percent of the map crop (src/data/map.ts); distances in meters, from the map's scale.
 * Only arithmetic and square roots, so every engine computes the same numbers.
 */
import { MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import type { Rng } from "./random";

export const M_PER_PCT_X = MAP_WIDTH_M / 100;
export const M_PER_PCT_Y = MAP_HEIGHT_M / 100;

export function distM(ax: number, ay: number, bx: number, by: number): number {
  const dx = (ax - bx) * M_PER_PCT_X;
  const dy = (ay - by) * M_PER_PCT_Y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Minutes on foot: 1,2 m/s, × 1,3 for alleys that do not go in a straight line (as walkMinutes in src/data/map.ts). */
export function walkMin(meters: number): number {
  return (meters * 1.3) / 72;
}

/** How far people spread around a zone's center, from its capacity: 8 m at a bar, up to 60 m at the Arena. */
export function zoneRadiusM(capacity: number): number {
  return Math.min(60, Math.max(8, Math.sqrt(capacity) * 0.5));
}

/** A random point within radiusM of (cx, cy), by rejection sampling (no trigonometry), kept on the map. */
export function scatter(rng: Rng, cx: number, cy: number, radiusM: number, out: { x: number; y: number }) {
  let u = 0;
  let v = 0;
  do {
    u = rng() * 2 - 1;
    v = rng() * 2 - 1;
  } while (u * u + v * v > 1);
  out.x = Math.min(100, Math.max(0, cx + (u * radiusM) / M_PER_PCT_X));
  out.y = Math.min(100, Math.max(0, cy + (v * radiusM) / M_PER_PCT_Y));
  return out;
}
