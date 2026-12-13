import { describe, expect, it } from "vitest";
import { levelGate, nextShopUnlock } from "@/components/shop/level-gate";

describe("levelGate", () => {
  it("computes xpNeeded, festivalsNeeded, and percentage for level 5", () => {
    expect(levelGate(5, 0)).toEqual({
      minLevel: 5,
      xpNeeded: 2500,
      festivalsNeeded: 2,
      pct: 0,
    });

    expect(levelGate(5, 1250)).toEqual({
      minLevel: 5,
      xpNeeded: 1250,
      festivalsNeeded: 1,
      pct: 50,
    });
  });

  it("returns null when already unlocked or when minLevel is null", () => {
    expect(levelGate(5, 2500)).toBeNull();
    expect(levelGate(null, 0)).toBeNull();
  });
});

describe("nextShopUnlock", () => {
  it("returns the closest locked level and its items", () => {
    const unlock = nextShopUnlock(0);
    expect(unlock).not.toBeNull();
    expect(unlock?.level).toBe(5);
    expect(unlock?.items.some((item) => item.name === "Loc în față la Central Stage")).toBe(
      true,
    );
  });

  it("returns null at max level", () => {
    expect(nextShopUnlock(10)).toBeNull();
  });
});
