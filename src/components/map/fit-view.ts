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

/**
 * Keeps the map in the viewport. `bottomInsetPct` is the part of the height under a card at the bottom (a phone's
 * sheet), `leftInsetPct` the part of the width under a panel on the left (the side panel on a wide screen): the map
 * may move that far further, so what lies under the panel can still be brought beside it.
 */
export function clampTransform(
  scale: number,
  left: number,
  top: number,
  viewportAspect: number,
  bottomInsetPct = 0,
  leftInsetPct = 0,
): ViewTransform {
  const MA = MAP_ASPECT;
  const Av = viewportAspect;
  const clampedScale = Math.min(8, Math.max(1, scale));
  const safeInset = Math.min(90, Math.max(0, bottomInsetPct));
  const avail = 100 - safeInset;
  const safeLeft = Math.min(90, Math.max(0, leftInsetPct));
  const availW = 100 - safeLeft;

  const wPct = 100 * clampedScale;
  const clampedLeft =
    wPct <= availW
      ? safeLeft + (availW - wPct) / 2
      : Math.min(safeLeft, Math.max(100 - wPct, left));

  const hPct = 100 * clampedScale * (Av / MA);
  const clampedTop =
    hPct <= avail
      ? (avail - hPct) / 2
      : Math.min(0, Math.max(avail - hPct, top));

  return { scale: clampedScale, left: clampedLeft, top: clampedTop };
}

/** Centres (cx, cy) horizontally in the part of the viewport beside a left panel, vertically in the whole viewport. */
function clampView(
  scale: number,
  cx: number,
  cy: number,
  viewportAspect: number,
  bottomInsetPct = 0,
  leftInsetPct = 0,
): ViewTransform {
  return clampTransform(
    scale,
    50 + leftInsetPct / 2 - scale * cx,
    50 - scale * (viewportAspect / MAP_ASPECT) * cy,
    viewportAspect,
    bottomInsetPct,
    leftInsetPct,
  );
}

export function fullMapView(viewportAspect: number, bottomInsetPct = 0, leftInsetPct = 0): ViewTransform {
  return clampView(1, 50, 50, viewportAspect, bottomInsetPct, leftInsetPct);
}

/**
 * Puts (x, y) in the middle of what the fan sees, at this zoom: above a sheet at the bottom and beside a panel on the
 * left (the side panel on a wide screen).
 */
export function centerOnView(
  x: number,
  y: number,
  scale: number,
  viewportAspect: number,
  bottomInsetPct = 0,
  leftInsetPct = 0,
): ViewTransform {
  const left = 50 + leftInsetPct / 2 - scale * x;
  const top = (100 - bottomInsetPct) / 2 - scale * (viewportAspect / MAP_ASPECT) * y;
  return clampTransform(scale, left, top, viewportAspect, bottomInsetPct, leftInsetPct);
}

/** Fills the whole viewport, with no empty bands: the map is as tall as the viewport, centred on (cx, cy) in map %. */
export function coverView(
  viewportAspect: number,
  cx: number,
  cy: number,
  bottomInsetPct = 0,
  leftInsetPct = 0,
): ViewTransform {
  const scale = Math.max(1, MAP_ASPECT / viewportAspect);
  const v = clampView(scale, cx, cy, viewportAspect, bottomInsetPct, leftInsetPct);
  // Never leave an empty band under the map or at its left, not even behind the card or the side panel.
  return {
    ...v,
    left: Math.min(v.left, 0),
    top: Math.max(v.top, 100 - 100 * scale * (viewportAspect / MAP_ASPECT)),
  };
}

/**
 * What hides the viewport, in px: a sheet at the bottom or a side panel on the left (the map may be moved from under
 * them), and the controls over the top of the map.
 */
export interface ViewReserve {
  bottom: number;
  left: number;
  top: number;
}

/** A reserve in px as a percent of the viewport's size in that direction, at most 85. */
export function insetPct(reservePx: number, sizePx: number): number {
  return sizePx > 0 ? Math.min(85, Math.max(0, (reservePx / sizePx) * 100)) : 0;
}

/**
 * Fits the points above a sheet at the bottom and beside a panel on the left. The controls at the top only move the
 * centre down, midway between them and the sheet: they are small and the map shows between them, so the zoom does not
 * shrink for them (on a phone with a tall sheet that would leave the whole map in a strip). `widthPx` and `heightPx`
 * are the viewport's size.
 */
export function fitInFrame(
  points: FitPoint[],
  viewportAspect: number,
  widthPx: number,
  heightPx: number,
  reserve: ViewReserve,
  opts?: FitViewOpts,
): ViewTransform {
  const availW = Math.max(80, widthPx - reserve.left);
  const availH = Math.max(80, heightPx - reserve.bottom);
  const kx = availW / widthPx;
  const ky = availH / heightPx;
  const shiftDown = Math.max(0, Math.min(reserve.top, availH)) / 2;
  const v = fitView(points, availW / availH, opts);
  return clampTransform(
    v.scale * kx,
    (reserve.left / widthPx) * 100 + v.left * kx,
    (shiftDown / heightPx) * 100 + v.top * ky,
    viewportAspect,
    insetPct(reserve.bottom, heightPx),
    insetPct(reserve.left, widthPx),
  );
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
