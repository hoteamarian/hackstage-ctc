import { MAP_ASPECT, MAP_CROP } from "@/data/map";

/** Diametrul unui pin tipărit pe harta oficială (A, B …), în px ai imaginii (MAP_CROP). */
export const PRINTED_PIN_PX = 70;
/** Înălțimea cercului unui PinMarker `md` (`h-7`), în px CSS. */
export const PIN_BASE_PX = 28;

/** Cât se mărește un PinMarker ca să fie cel puțin cât pinul tipărit: 1 la zoom mic, apoi crește cu harta. */
export function pinScaleFor(viewScale: number, viewportWidthPx: number): number {
  if (!(viewportWidthPx > 0)) return 1;
  const printedPx = (PRINTED_PIN_PX / MAP_CROP.width) * viewScale * viewportWidthPx;
  return Math.round(Math.max(1, printedPx / PIN_BASE_PX) * 1000) / 1000;
}

export interface FitPoint {
  x: number;
  y: number;
}

export interface FitViewOpts {
  padding?: number;
  maxScale?: number;
}

export interface ViewTransform {
  scale: number;
  left: number;
  top: number;
}

export function clampTransform(
  scale: number,
  left: number,
  top: number,
  viewportAspect: number,
  bottomInsetPct = 0,
): ViewTransform {
  const MA = MAP_ASPECT;
  const Av = viewportAspect;
  const clampedScale = Math.min(8, Math.max(1, scale));
  const safeInset = Math.min(90, Math.max(0, bottomInsetPct));
  const avail = 100 - safeInset;

  const wPct = 100 * clampedScale;
  const clampedLeft =
    wPct <= 100
      ? (100 - wPct) / 2
      : Math.min(0, Math.max(100 - wPct, left));

  const hPct = 100 * clampedScale * (Av / MA);
  const clampedTop =
    hPct <= avail
      ? (avail - hPct) / 2
      : Math.min(0, Math.max(avail - hPct, top));

  return { scale: clampedScale, left: clampedLeft, top: clampedTop };
}

function clampView(
  scale: number,
  cx: number,
  cy: number,
  viewportAspect: number,
  bottomInsetPct = 0,
): ViewTransform {
  return clampTransform(
    scale,
    50 - scale * cx,
    50 - scale * (viewportAspect / MAP_ASPECT) * cy,
    viewportAspect,
    bottomInsetPct,
  );
}

export function fullMapView(viewportAspect: number, bottomInsetPct = 0): ViewTransform {
  return clampView(1, 50, 50, viewportAspect, bottomInsetPct);
}

export function centerOnView(
  x: number,
  y: number,
  scale: number,
  viewportAspect: number,
  bottomInsetPct = 0,
): ViewTransform {
  const left = 50 - scale * x;
  const top = (100 - bottomInsetPct) / 2 - scale * (viewportAspect / MAP_ASPECT) * y;
  return clampTransform(scale, left, top, viewportAspect, bottomInsetPct);
}

/** Fills the whole viewport, with no empty bands: the map is as tall as the viewport, centred on (cx, cy) in map %. */
export function coverView(
  viewportAspect: number,
  cx: number,
  cy: number,
  bottomInsetPct = 0,
): ViewTransform {
  const scale = Math.max(1, MAP_ASPECT / viewportAspect);
  const v = clampView(scale, cx, cy, viewportAspect, bottomInsetPct);
  // Never leave an empty band under the map, not even behind the card.
  return { ...v, top: Math.max(v.top, 100 - 100 * scale * (viewportAspect / MAP_ASPECT)) };
}

export function fitView(
  points: FitPoint[],
  viewportAspect: number,
  opts?: FitViewOpts,
): ViewTransform {
  const padding = opts?.padding ?? 0.2;
  const maxScale = opts?.maxScale ?? 6;
  const MA = MAP_ASPECT;
  const Av = viewportAspect;

  if (points.length === 0) {
    return clampView(1, 50, 50, Av);
  }

  let minX = points[0].x;
  let maxX = points[0].x;
  let minY = points[0].y;
  let maxY = points[0].y;

  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const bw = maxX - minX;
  const bh = maxY - minY;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const usable = 1 - 2 * padding;
  const sx = bw > 0 ? (usable * 100) / bw : Infinity;
  const sy = bh > 0 ? (usable * 100 * MA) / (Av * bh) : Infinity;

  const s = Math.min(maxScale, Math.max(1, Math.min(sx, sy)));
  return clampView(s, cx, cy, Av);
}
