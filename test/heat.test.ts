import { describe, expect, it } from "vitest";
import { heatColor, loadLevel, readableOn } from "@/lib/heat";

describe("loadLevel", () => {
  it("follows the thresholds from the plan: under 30% empty, over 85% full", () => {
    expect(loadLevel(0)).toBe("goală");
    expect(loadLevel(0.29)).toBe("goală");
    expect(loadLevel(0.3)).toBe("normală");
    expect(loadLevel(0.85)).toBe("normală");
    expect(loadLevel(0.86)).toBe("plină");
    expect(loadLevel(1)).toBe("plină");
  });
});

describe("heatColor", () => {
  it("returns hex, for the canvas too", () => {
    for (const load of [0, 0.29, 0.3, 0.85, 0.86, 1]) expect(heatColor(load)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("starts at NIBIRU blue, stays pink up to 85% and turns red above", () => {
    expect(heatColor(0)).toBe("#bce7ff");
    expect(heatColor(0.3)).toBe("#f8a7d3");
    expect(heatColor(0.85)).toBe("#bd145c");
    expect(heatColor(0.86)).toBe("#e40014");
  });

  it("clamps out-of-range and missing values", () => {
    expect(heatColor(-1)).toBe(heatColor(0));
    expect(heatColor(2)).toBe(heatColor(1));
    expect(heatColor(Number.NaN)).toBe(heatColor(0));
  });
});

describe("readableOn", () => {
  it("puts black on the light end of the scale and white on the red end", () => {
    expect(readableOn(heatColor(0))).toBe("#000000");
    expect(readableOn(heatColor(0.5))).toBe("#000000");
    expect(readableOn(heatColor(0.95))).toBe("#ffffff");
    expect(readableOn("#ffffff")).toBe("#000000");
    expect(readableOn("#000000")).toBe("#ffffff");
  });
});
