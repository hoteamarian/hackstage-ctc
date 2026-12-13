import { describe, expect, it } from "vitest";
import { clampOffset } from "@/data/hunt";

describe("clampOffset", () => {
  it("clamps oversized horizontal offset to 0.8 * radiusM", () => {
    expect(clampOffset({ dx: 300, dy: 0 }, 100)).toEqual({ dx: 80, dy: 0 });
  });

  it("keeps offsets already inside 0.8 * radiusM unchanged", () => {
    expect(clampOffset({ dx: 30, dy: 40 }, 100)).toEqual({ dx: 30, dy: 40 });
  });

  it("preserves direction when scaling down diagonal offsets", () => {
    expect(clampOffset({ dx: -300, dy: -400 }, 100)).toEqual({ dx: -48, dy: -64 });
  });
});
