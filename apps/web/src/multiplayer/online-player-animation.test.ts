import { describe, expect, it } from "vitest";
import { getOnlineAnimationMovement, getOnlineFacingYaw } from "./online-player-animation.js";

describe("getOnlineAnimationMovement", () => {
  it("converts interpolated movement to a normalized direction and pace", () => {
    expect(getOnlineAnimationMovement(0, -3.6, 0.5, 7.2)).toEqual({ x: 0, z: -1 });
    expect(getOnlineAnimationMovement(1.8, 0, 0.5, 7.2)).toEqual({ x: 0.5, z: 0 });
  });

  it("bounds diagonal motion and treats invalid timing as stationary", () => {
    const diagonal = getOnlineAnimationMovement(5, 5, 1, 1);
    expect(Math.hypot(diagonal.x, diagonal.z)).toBeCloseTo(1);
    expect(getOnlineAnimationMovement(1, 1, 0, 5)).toEqual({ x: 0, z: 0 });
    expect(getOnlineAnimationMovement(Number.NaN, 1, 1, 5)).toEqual({ x: 0, z: 0 });
  });
});

describe("getOnlineFacingYaw", () => {
  it("faces both players toward the net from their own court side", () => {
    expect(getOnlineFacingYaw(true)).toBe(0);
    expect(getOnlineFacingYaw(false)).toBe(Math.PI);
  });
});
