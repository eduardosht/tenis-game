import { describe, expect, it } from "vitest";
import { isSwingAnimationExpired } from "./swing-state.js";

describe("isSwingAnimationExpired", () => {
  it("keeps a swing active until its server-tick duration elapses", () => {
    expect(isSwingAnimationExpired(120, 139, 20)).toBe(false);
    expect(isSwingAnimationExpired(120, 140, 20)).toBe(true);
  });

  it("ignores invalid, reversed, or zero-duration ticks", () => {
    expect(isSwingAnimationExpired(-1, 10, 5)).toBe(false);
    expect(isSwingAnimationExpired(11, 10, 5)).toBe(false);
    expect(isSwingAnimationExpired(10, 10, 0)).toBe(false);
    expect(isSwingAnimationExpired(Number.NaN, 10, 5)).toBe(false);
  });
});
