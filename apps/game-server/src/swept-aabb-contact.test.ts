import { describe, expect, it } from "vitest";
import { getSegmentAabbContactFraction } from "./swept-aabb-contact.js";

const bounds = { minX: -1, maxX: 1, minY: 0, maxY: 2, minZ: -1, maxZ: 1 } as const;

describe("getSegmentAabbContactFraction", () => {
  it("detects a segment crossing the box between its endpoints", () => {
    expect(getSegmentAabbContactFraction(
      { x: -3, y: 1, z: 0 },
      { x: 3, y: 1, z: 0 },
      bounds,
    )).toBeCloseTo(1 / 3);
  });

  it("returns zero when the segment starts inside the box", () => {
    expect(getSegmentAabbContactFraction(
      { x: 0, y: 1, z: 0 },
      { x: 3, y: 1, z: 0 },
      bounds,
    )).toBe(0);
  });

  it("rejects misses, including parallel segments outside a box face", () => {
    expect(getSegmentAabbContactFraction(
      { x: -3, y: 3, z: 0 },
      { x: 3, y: 3, z: 0 },
      bounds,
    )).toBeNull();
    expect(getSegmentAabbContactFraction(
      { x: 2, y: 0, z: 0 },
      { x: 2, y: 2, z: 0 },
      bounds,
    )).toBeNull();
  });
});
