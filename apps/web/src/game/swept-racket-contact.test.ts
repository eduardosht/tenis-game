import { describe, expect, it } from "vitest";
import { sweptBallTouchesRacket, type ContactTransform } from "./swept-racket-contact.js";

const racket: ContactTransform = {
  position: { x: 0, y: 1, z: 0 },
  rotation: { x: 0, y: 0, z: 0, w: 1 },
};
const sensor = { x: 0.34, y: 0.32, z: 0.19 };

describe("swept racket contact", () => {
  it("detects a fast ball crossing the sensor between physics steps", () => {
    expect(sweptBallTouchesRacket(
      { x: 0, y: 1, z: 0.3 },
      { x: 0, y: 1, z: 0.07 },
      racket,
      racket,
      sensor,
      0.034,
    )).toBe(true);
  });

  it("rejects a path that stays outside the racket volume", () => {
    expect(sweptBallTouchesRacket(
      { x: 1, y: 1, z: 0.3 },
      { x: 1, y: 1, z: 0.07 },
      racket,
      racket,
      sensor,
      0.034,
    )).toBe(false);
  });

  it("accounts for the racket's orientation", () => {
    const rotated = {
      ...racket,
      rotation: { x: 0, y: Math.SQRT1_2, z: 0, w: Math.SQRT1_2 },
    };
    expect(sweptBallTouchesRacket(
      { x: 0, y: 1, z: 0.3 },
      { x: 0, y: 1, z: 0.07 },
      rotated,
      rotated,
      sensor,
      0.034,
    )).toBe(true);
  });
});
