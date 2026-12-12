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
