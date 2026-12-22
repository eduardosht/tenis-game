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
  const flight = (tick: number) => ({
    ...snapshot(tick, tick / 10),
    event: "flying",
    position: { x: tick / 10, y: 3, z: -4 - tick / 20 },
  });

  it("continues a straight flight through a 650 ms outage while still reporting stale data", () => {
    const buffer = new BallInterpolator();
    buffer.push(flight(0), 0);
    let last = buffer.sample(0, 0)!;
    for (let i = 1; i <= 39; i++) {
      const current = buffer.sample(i * 1_000 / 60, 0)!;
      expect(current.x - last.x).toBeCloseTo(0.1);
      last = current;
    }
    expect(buffer.isStale(650)).toBe(true);
    expect(buffer.sample(2_000, 0)).toEqual(last);
    buffer.push(snapshot(120, 9, false), 2_000);
    expect(buffer.sample(2_000)).toEqual(snapshot(120, 9).position);
    expect(buffer.isStale(2_000)).toBe(false);
  });

  it("keeps a steady flight when delayed ticks arrive in bursts at different frame rates", () => {
    for (const fps of [30, 60, 120]) {
      const buffer = new BallInterpolator();
      buffer.push(flight(0), 0);
      let previous = buffer.sample(0, 0)!.x;
      for (let frame = 1; frame <= fps; frame++) {
        const now = frame * 1_000 / fps;
        const tick = frame * 60 / fps;
        if (tick % 12 === 0) {
          for (let delayed = tick - 10; delayed <= tick - 4; delayed += 2) {
            buffer.push(flight(delayed), now);
          }
        }
        const x = buffer.sample(now, 0)!.x;
        const speed = (x - previous) * fps;
        expect(speed).toBeGreaterThanOrEqual(6 * 0.8 - 1e-6);
        expect(speed).toBeLessThanOrEqual(6 * 1.2 + 1e-6);
        previous = x;
      }
    }
  });

  it("does not rewind when the first queued update after an outage is already behind", () => {
    const buffer = new BallInterpolator();
    buffer.push(flight(0), 0);
    const prior = buffer.sample(600, 0)!;
    buffer.push(flight(27), 601);
    const next = buffer.sample(616, 0)!;
    expect(next.x).toBeGreaterThan(prior.x);
    buffer.push(flight(38), 620);
    expect(buffer.sample(633, 0)!.x - next.x).toBeLessThan(0.13);
    expect(buffer.isStale(633)).toBe(false);
  });

  it("never invents a bounce, net crossing, or return", () => {
    const buffer = new BallInterpolator();
    buffer.push({ ...flight(0), position: { x: 0, y: 0.3, z: 1 }, event: "bounce" }, 0);
    const floor = buffer.sample(500)!;
    expect(floor.y).toBeCloseTo(0.034);
    expect(floor.x).toBeLessThan(1.5);
    expect(buffer.sample(800)).toEqual(floor);
    const net = new BallInterpolator();
    net.push({ ...flight(0), position: { x: 0, y: 0.9, z: 0.6 } }, 0);
    expect(net.sample(600)!.z).toBeGreaterThan(0);
    net.push({ ...flight(5), position: { x: 0, y: 1.3, z: 2 }, velocity: { x: 0, y: 1, z: 10 } }, 610);
    expect(net.sample(610)!.z).toBe(2);
  });

  it("limits the tangent of a curve and respects slow motion during an outage", () => {
    const curve = new BallInterpolator(), slow = new BallInterpolator();
    curve.push({ ...flight(0), curved: true }, 0);
    slow.push({ ...flight(0), timeScale: 0.2 }, 0);
    expect(curve.sample(600, 0)!.x).toBeCloseTo(0.6);
    expect(slow.sample(600, 0)!.x).toBeCloseTo(0.72);
  });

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
