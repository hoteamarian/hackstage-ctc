/**
 * Zone colors by load (0 = empty, 1 = full), shared by the organizer map, the fan map and the panel.
 * Returns hex, so the heatmap canvas can use the same scale. Thresholds from docs/PLAN.md:
 * under 30% a zone counts as empty, over 85% it is full (red).
 */
export const EMPTY_BELOW = 0.3;
export const FULL_ABOVE = 0.85;

/** Color stops: NIBIRU blue (empty), the eps chart pinks up to 85%, then red only once a zone is full. */
export const HEAT_STOPS: readonly (readonly [number, string])[] = [
  [0, "#bce7ff"],
  [EMPTY_BELOW, "#f8a7d3"],
  [0.6, "#ed4b9b"],
  [FULL_ABOVE, "#bd145c"],
  [0.86, "#e40014"],
  [1, "#b8000f"],
];

export type LoadLevel = "goală" | "normală" | "plină";

export function loadLevel(load: number): LoadLevel {
  if (load < EMPTY_BELOW) return "goală";
  if (load > FULL_ABOVE) return "plină";
  return "normală";
}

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

/** Black or white, whichever reads better on a heat color (WCAG contrast), for text on a colored pin. */
export function readableOn(hex: string): "#000000" | "#ffffff" {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? "#000000" : "#ffffff";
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
