import { describe, expect, it } from "vitest";
import { MAP_ASPECT } from "@/data/map";
import { centerOnView } from "@/components/map/fit-view";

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

  it("accounts for bottomInsetPct when centering vertically", () => {
    const view = centerOnView(50, 50, 2, MAP_ASPECT, 20);
    expect(view.scale).toBe(2);
    expect(view.left).toBe(-50);
    // (100 - 20) / 2 - 2 * 1 * 50 = 40 - 100 = -60, within [80 - 200, 0]
    expect(view.top).toBe(-60);
  });
});
