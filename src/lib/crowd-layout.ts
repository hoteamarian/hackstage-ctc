/**
 * Where the queue's minutes go on the fan's map (docs/AGLOMERATIE.md): beside each pin, on the side with room at the
 * map's current size, or nowhere when neither side has room. The pin itself always stays, in red over the threshold;
 * zooming in brings its minutes back. Chips are placed in the order given: the caller puts the shortest queues first,
 * since they say where to go. Sizes are those of PinMarker and of the chip in src/components/fan/crowd.tsx, in CSS px.
 */
import { MAP_CROP } from "@/data/map";

const PILL_H = 28;
const TAIL = 6;
const CHIP_H = 24;
const GAP = 2;

export type Side = "left" | "right";

export interface LaidPin {
  id: string;
  /** Position in percent of MAP_CROP, as the pin's. */
  x: number;
  y: number;
  /** The pill's width, from its letters and icon (pillWidth). */
  width: number;
  /** The chip beside it, if it has one: its width and the side tried first. */
  chip?: { width: number; prefer: Side };
}

/** A pin's pill: at least 32 px (min-w-8), 6 px of padding each side, ~8 px a bold letter, 18 px more with an icon. */
export const pillWidth = (letters: string, icon: boolean) => Math.max(32, 12 + 8 * letters.length) + (icon ? 18 : 0);

/** A chip: 6 px of padding each side, the 12 px hourglass and its gap, ~7 px a character. */
export const chipWidth = (text: string) => 32 + 7 * text.length;

type Box = readonly [left: number, top: number, right: number, bottom: number];

const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * The side of each pin's chip, or null where it does not fit, for a map drawn `mapWidthPx` wide. Before the map is
 * measured (0), every chip goes on its preferred side.
 */
export function placeChips(pins: readonly LaidPin[], mapWidthPx: number): Record<string, Side | null> {
  const sides: Record<string, Side | null> = {};
  if (mapWidthPx <= 0) {
    for (const p of pins) if (p.chip) sides[p.id] = p.chip.prefer;
    return sides;
  }

  const mapHeightPx = (mapWidthPx * MAP_CROP.height) / MAP_CROP.width;
  const at = (p: LaidPin) => ({ x: (p.x / 100) * mapWidthPx, y: (p.y / 100) * mapHeightPx });
  const taken: Box[] = pins.map((p) => {
    const { x, y } = at(p);
    return [x - p.width / 2, y - TAIL - PILL_H, x + p.width / 2, y - TAIL];
  });

  for (const p of pins) {
    if (!p.chip) continue;
    const { x, y } = at(p);
    const top = y - TAIL - PILL_H / 2 - CHIP_H / 2;
    const boxOn = (side: Side): Box =>
      side === "right"
        ? [x + p.width / 2 + GAP, top, x + p.width / 2 + GAP + p.chip!.width, top + CHIP_H]
        : [x - p.width / 2 - GAP - p.chip!.width, top, x - p.width / 2 - GAP, top + CHIP_H];
    const other: Side = p.chip.prefer === "right" ? "left" : "right";
    sides[p.id] = null;
    for (const side of [p.chip.prefer, other]) {
      const box = boxOn(side);
      if (taken.some((t) => overlaps(t, box))) continue;
      taken.push(box);
      sides[p.id] = side;
      break;
    }
  }
  return sides;
}

// ---------------------------------------------------------------------------------------------------------------
// The organizer's map: round zone dots centered on their point, a queue's minutes beside each.

export type Around = "right" | "left" | "below" | "above";

export interface LaidDot {
  id: string;
  /** Position in percent of MAP_CROP, as the dot's center. */
  x: number;
  y: number;
  /** The dot's diameter, in CSS px. */
  size: number;
  /** The minutes beside it, if it has some: their badge's width. */
  badge?: { width: number };
}

/** The badge of a queue's minutes on the organizer's map: 18 px high, 3 px from its dot. */
export const BADGE_H = 18;
export const BADGE_GAP = 3;
/** Its width: 6 px of padding each side, ~6,5 px a character at 11 px. */
export const badgeWidth = (text: string) => Math.ceil(12 + 6.5 * text.length);

const SIDES: readonly Around[] = ["right", "left", "below", "above"];

/**
 * The side of each dot its badge goes on: the first of right, left, below, above that touches no dot and no badge
 * already placed, or null where none does, for a map drawn `mapWidthPx` wide. Badges are placed in the order given.
 * Before the map is measured (0), every badge goes on the right.
 */
export function placeBadges(dots: readonly LaidDot[], mapWidthPx: number): Record<string, Around | null> {
  const sides: Record<string, Around | null> = {};
  if (mapWidthPx <= 0) {
    for (const d of dots) if (d.badge) sides[d.id] = "right";
    return sides;
  }
  const mapHeightPx = (mapWidthPx * MAP_CROP.height) / MAP_CROP.width;
  const at = (d: LaidDot) => ({ x: (d.x / 100) * mapWidthPx, y: (d.y / 100) * mapHeightPx });
  const taken: Box[] = dots.map((d) => {
    const { x, y } = at(d);
    return [x - d.size / 2, y - d.size / 2, x + d.size / 2, y + d.size / 2];
  });
  for (const d of dots) {
    if (!d.badge) continue;
    const { x, y } = at(d);
    const r = d.size / 2 + BADGE_GAP;
    const w = d.badge.width;
    const boxes: Record<Around, Box> = {
      right: [x + r, y - BADGE_H / 2, x + r + w, y + BADGE_H / 2],
      left: [x - r - w, y - BADGE_H / 2, x - r, y + BADGE_H / 2],
      below: [x - w / 2, y + r, x + w / 2, y + r + BADGE_H],
      above: [x - w / 2, y - r - BADGE_H, x + w / 2, y - r],
    };
    sides[d.id] = null;
    for (const side of SIDES) {
      if (taken.some((t) => overlaps(t, boxes[side]))) continue;
      taken.push(boxes[side]);
      sides[d.id] = side;
      break;
    }
  }
  return sides;
}
