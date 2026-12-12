/**
 * Zone colors by load (0 = empty, 1 = full), for the organizer's map and panel, and the thresholds every screen
 * shares. Returns hex, so the heatmap canvas can use the same scale. Thresholds from docs/PLAN.md:
 * under 30% a zone counts as empty, over 85% it is full (red).
 */
export const EMPTY_BELOW = 0.3;
export const FULL_ABOVE = 0.85;
/** On the fan's map, a crowded zone stays crowded until it falls under this (docs/AGLOMERATIE.md), so it does not flicker. */
export const FULL_EXIT = 0.8;
/** A queue of at least this many minutes is long: the organizer's alert, and red on the fan's map. */
export const LONG_QUEUE_MIN = 15;

/** Color stops: NIBIRU blue (empty), the eps chart pinks up to 85%, then red only once a zone is full. */
export const HEAT_STOPS: readonly (readonly [number, string])[] = [
  [0, "#bce7ff"],
  [EMPTY_BELOW, "#f8a7d3"],
  [0.6, "#ed4b9b"],
  [FULL_ABOVE, "#bd145c"],
  [0.86, "#e40014"],
  [1, "#b8000f"],
];

export function heatColor(load: number): string {
  const t = Math.min(1, Math.max(0, Number.isFinite(load) ? load : 0));
  for (let i = 1; i < HEAT_STOPS.length; i++) {
    const [at, to] = HEAT_STOPS[i];
    if (t <= at) {
      const [from, fromColor] = HEAT_STOPS[i - 1];
      return mix(fromColor, to, at === from ? 1 : (t - from) / (at - from));
    }
  }
  return HEAT_STOPS[HEAT_STOPS.length - 1][1];
}

function mix(a: string, b: string, t: number): string {
  const ca = rgb(a);
  const cb = rgb(b);
  return `#${ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
