import { describe, expect, it } from "vitest";
import { getSwingAnimationProgress } from "./swing-animation.js";

describe("getSwingAnimationProgress", () => {
  it("aligns animation progress to the server tick and local time between patches", () => {
    expect(getSwingAnimationProgress(100, 106, 0, 30)).toBeCloseTo(0.2);
    expect(getSwingAnimationProgress(100, 106, 100, 30)).toBeCloseTo(0.4);
  });

  it("clamps before and after the swing and safely handles invalid timing", () => {
    expect(getSwingAnimationProgress(100, 98, 0, 30)).toBe(0);
    expect(getSwingAnimationProgress(100, 140, 0, 30)).toBe(1);
    expect(getSwingAnimationProgress(-1, 140, 0, 30)).toBe(0);
    expect(getSwingAnimationProgress(100, 140, Number.NaN, 30)).toBe(0);
  });
});
