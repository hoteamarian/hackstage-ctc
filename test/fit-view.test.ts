import { describe, expect, it } from "vitest";
import {
  centerOnView,
  clampTransform,
  coverView,
  fitInFrame,
  fitView,
  pinScaleFor,
  type ViewTransform,
} from "@/components/map/fit-view";
import { MAP_ASPECT } from "@/data/map";

/** Where a map point (x, y in % of the map) lands in the viewport, as fractions of its width and height. */
function onScreen(v: ViewTransform, aspect: number, p: { x: number; y: number }) {
  return {
    fx: (v.left + v.scale * p.x) / 100,
    fy: (v.top + v.scale * (aspect / MAP_ASPECT) * p.y) / 100,
  };
}

const PHONE = { w: 375, h: 652 };
const DESKTOP = { w: 1366, h: 704 };
const NONE = { bottom: 0, left: 0, top: 0 };

describe("clampTransform", () => {
  it("without a side panel keeps the map from leaving a band at the left or right", () => {
    const aspect = PHONE.w / PHONE.h;
    expect(clampTransform(3, 10, 0, aspect).left).toBe(0);
    expect(clampTransform(3, -500, 0, aspect).left).toBe(100 - 300);
  });

  it("beside a side panel lets the map move right up to the panel's edge, no further", () => {
    const aspect = DESKTOP.w / DESKTOP.h;
    expect(clampTransform(2, 20, 0, aspect, 0, 30).left).toBe(20);
    expect(clampTransform(2, 45, 0, aspect, 0, 30).left).toBe(30);
  });

  it("at its smallest the map slides between the viewport's left edge and the panel", () => {
    const aspect = 3;
    expect(clampTransform(1, -5, 0, aspect, 0, 20).left).toBe(0);
    expect(clampTransform(1, 12, 0, aspect, 0, 20).left).toBe(12);
    expect(clampTransform(1, 25, 0, aspect, 0, 20).left).toBe(20);
  });
});

describe("fitInFrame", () => {
  it("with nothing reserved is the plain fit", () => {
    const aspect = PHONE.w / PHONE.h;
    const points = [
      { x: 40, y: 40 },
      { x: 60, y: 55 },
    ];
    const plain = fitView(points, aspect);
    const framed = fitInFrame(points, aspect, PHONE.w, PHONE.h, NONE);
    expect(framed.scale).toBeCloseTo(plain.scale, 6);
    expect(framed.left).toBeCloseTo(plain.left, 6);
    expect(framed.top).toBeCloseTo(plain.top, 6);
  });

  it("beside a side panel puts the points in the free part, not under the panel", () => {
    const aspect = DESKTOP.w / DESKTOP.h;
    const reserve = { bottom: 0, left: 404, top: 0 };
    const p = { x: 60, y: 50 };
    const v = fitInFrame([p], aspect, DESKTOP.w, DESKTOP.h, reserve, { padding: 0.05, maxScale: 6 });
    const { fx } = onScreen(v, aspect, p);
    const freeCentre = (404 + (DESKTOP.w - 404) / 2) / DESKTOP.w;
    expect(fx).toBeGreaterThan(404 / DESKTOP.w);
    expect(fx).toBeCloseTo(freeCentre, 2);
  });

  it("above a sheet keeps the point above it, midway down from the controls", () => {
    const aspect = PHONE.w / PHONE.h;
    const reserve = { bottom: 416, left: 0, top: 150 };
    const p = { x: 55, y: 45 };
    const v = fitInFrame([p], aspect, PHONE.w, PHONE.h, reserve, { padding: 0.05, maxScale: 6 });
    const { fy } = onScreen(v, aspect, p);
    const sheetTop = (PHONE.h - 416) / PHONE.h;
    const controls = 150 / PHONE.h;
    expect(fy).toBeGreaterThan(controls);
    expect(fy).toBeLessThan(sheetTop);
    expect(fy).toBeCloseTo((controls + sheetTop) / 2, 2);
  });

  it("does not zoom out for the controls: the same zoom as without them", () => {
    const aspect = PHONE.w / PHONE.h;
    const points = [
      { x: 50, y: 40 },
      { x: 61, y: 60 },
    ];
    const withControls = fitInFrame(points, aspect, PHONE.w, PHONE.h, { bottom: 416, left: 0, top: 150 });
    const without = fitInFrame(points, aspect, PHONE.w, PHONE.h, { bottom: 416, left: 0, top: 0 });
    expect(withControls.scale).toBeCloseTo(without.scale, 6);
  });
});

describe("coverView", () => {
  it("beside a side panel still leaves no empty band at the left", () => {
    const aspect = DESKTOP.w / DESKTOP.h;
    for (const leftInset of [0, 10, 30]) {
      const v = coverView(aspect, 69, 60, 0, leftInset);
      expect(v.left).toBeLessThanOrEqual(0);
      expect(v.left + 100 * v.scale).toBeGreaterThanOrEqual(100 - 1e-9);
    }
  });
});

describe("centerOnView", () => {
  it("centers (50, 50) at scale 2 when viewport aspect matches MAP_ASPECT", () => {
    const view = centerOnView(50, 50, 2, MAP_ASPECT, 0);
    expect(view.scale).toBe(2);
    expect(view.left).toBe(-50);
    expect(view.top).toBe(-50);
  });

  it("clamps a corner point (0, 0) at scale 3 to left = 0 and top = 0", () => {
    const view = centerOnView(0, 0, 3, MAP_ASPECT, 0);
    expect(view.scale).toBe(3);
    expect(view.left).toBe(0);
    expect(view.top).toBe(0);
  });

  it("preserves scale within [1, 8] and clamps outside that range", () => {
    expect(centerOnView(40, 60, 3.5, MAP_ASPECT, 0).scale).toBe(3.5);
    expect(centerOnView(40, 60, 1, MAP_ASPECT, 0).scale).toBe(1);
    expect(centerOnView(40, 60, 8, MAP_ASPECT, 0).scale).toBe(8);
    expect(centerOnView(40, 60, 0.5, MAP_ASPECT, 0).scale).toBe(1);
    expect(centerOnView(40, 60, 12, MAP_ASPECT, 0).scale).toBe(8);
  });

  it("beside a side panel puts the point in the middle of the free part, not under the panel", () => {
    const aspect = DESKTOP.w / DESKTOP.h;
    const leftInset = (404 / DESKTOP.w) * 100;
    const p = { x: 60, y: 50 };
    const v = centerOnView(p.x, p.y, 3, aspect, 0, leftInset);
    const { fx } = onScreen(v, aspect, p);
    expect(fx).toBeCloseTo((404 + (DESKTOP.w - 404) / 2) / DESKTOP.w, 6);
  });

  it("accounts for bottomInsetPct when centering vertically", () => {
    const view = centerOnView(50, 50, 2, MAP_ASPECT, 20);
    expect(view.scale).toBe(2);
    expect(view.left).toBe(-50);
    // (100 - 20) / 2 - 2 * 1 * 50 = 40 - 100 = -60, within [80 - 200, 0]
    expect(view.top).toBe(-60);
  });
});

describe("pinScaleFor", () => {
  it("stays at 1 when printed pin is smaller than base pin", () => {
    expect(pinScaleFor(1, 390)).toBe(1);
  });

  it("matches printed pin size at max zoom on phone and desktop", () => {
    expect(pinScaleFor(8, 390)).toBe(2.031);
    expect(pinScaleFor(8, 1200)).toBe(6.25);
  });

  it("returns 1 when viewport width is 0 or invalid", () => {
    expect(pinScaleFor(3, 0)).toBe(1);
  });
});
