import { describe, expect, it } from "vitest";
import { BallInterpolator, type BallSnapshot } from "./ball-interpolation";

function snapshot(serverTick: number, x: number, active = true): BallSnapshot {
  return {
    active,
    serverTick,
    position: { x, y: 2, z: -4 },
    velocity: { x: 6, y: 0, z: -3 },
  };
}

describe("BallInterpolator", () => {
  it("interpolates between authoritative snapshots at the delayed render tick", () => {
    const interpolator = new BallInterpolator();
    interpolator.push(snapshot(10, 0), 1_000);
    interpolator.push(snapshot(14, 4), 1_066.67);

    expect(interpolator.sample(1_066.67, 2)).toEqual({ x: 2, y: 2, z: -4 });
  });

  it("extrapolates briefly from server velocity when a patch is delayed", () => {
    const interpolator = new BallInterpolator();
    interpolator.push(snapshot(10, 0), 1_000);

    const result = interpolator.sample(1_050, 0)!;
    expect(result.x).toBeCloseTo(0.3);
    expect(result.y).toBeCloseTo(1.9877375);
    expect(result.z).toBeCloseTo(-4.15);
  });

  it("rejects duplicate or older ticks and resets its buffer when ball activity changes", () => {
    const interpolator = new BallInterpolator();
    interpolator.push(snapshot(10, 1), 1_000);
    expect(interpolator.push(snapshot(10, 50), 1_010)).toBe(false);
    expect(interpolator.push(snapshot(9, 80), 1_020)).toBe(false);
    expect(interpolator.push(snapshot(12, 9, false), 1_040)).toBe(true);

    expect(interpolator.sample(1_040)).toEqual({ x: 9, y: 2, z: -4 });
  });

  it("does not rewind the display when a delayed patch arrives and bounds a blackout", () => {
    const buffer = new BallInterpolator();
    buffer.push(snapshot(10, 0), 0);
    const before = buffer.sample(120)!.x;
    buffer.push(snapshot(13, 0.3), 121);
    expect(buffer.sample(121)!.x).toBeCloseTo(before);
    expect(buffer.isStale(310)).toBe(true);
    expect(buffer.sample(800)!.x).toBeCloseTo(0.9);
    buffer.push(snapshot(56, 4.6), 801);
    expect(buffer.isStale(801)).toBe(false);
    expect(buffer.sample(801)!.x).toBe(4.6);
  });

  it("respects time slow and does not extrapolate under the court", () => {
    const buffer = new BallInterpolator();
    buffer.push({ ...snapshot(1, 0), timeScale: 0.2, velocity: { x: 6, y: -110, z: 0 } }, 0);
    expect(buffer.sample(100, 0)!.x).toBeCloseTo(0.12);
    expect(buffer.sample(100, 0)!.y).toBe(0);
  });

  it("ignores invalid snapshots", () => {
    const interpolator = new BallInterpolator();
    expect(interpolator.push({ ...snapshot(10, 0), position: { x: Number.NaN, y: 0, z: 0 } }, 1_000)).toBe(false);
    expect(interpolator.sample(1_000)).toBeUndefined();
  });
});
