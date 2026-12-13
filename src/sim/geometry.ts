/**
 * Positions are in percent of the map crop (src/data/map.ts); distances in meters, from the map's scale.
 * Only arithmetic and square roots, so every engine computes the same numbers.
 */
import { MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import { WALK_M_PER_MIN } from "./params";
import type { Rng } from "./random";

export const M_PER_PCT_X = MAP_WIDTH_M / 100;
export const M_PER_PCT_Y = MAP_HEIGHT_M / 100;

export function distM(ax: number, ay: number, bx: number, by: number): number {
  const dx = (ax - bx) * M_PER_PCT_X;
  const dy = (ay - by) * M_PER_PCT_Y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Minutes on foot at the planner's pace (WALK_M_PER_MIN), for meters actually walked (along the walkways: src/sim/walkways.ts, routeMeters). */
export function walkMin(meters: number): number {
  return meters / WALK_M_PER_MIN;
}

/**
 * How far people spread around a zone's center, from its capacity: the circle that holds it at 2 people/m², the
 * planning density of standing crowds (UK guidance, G. K. Still). NIBIRU Arena's 30.000 need ~69 m; at least 8 m.
 * 2π as a literal: only arithmetic and square roots in the simulator.
 */
export function zoneRadiusM(capacity: number): number {
  return Math.max(8, Math.sqrt(capacity / (2 * 6.283185307179586)));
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
