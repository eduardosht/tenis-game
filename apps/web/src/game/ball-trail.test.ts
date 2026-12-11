import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  appendBallTrailSample,
  createBallTrailGeometry,
  updateBallTrailGeometry,
  type BallTrailSample,
} from "./ball-trail.js";

describe("provisional tennis ball trail", () => {
  it("bounds sampled history by lifetime and capacity", () => {
    const samples: BallTrailSample[] = [];
    for (let index = 0; index < 8; index += 1) {
      expect(appendBallTrailSample(samples, {
        position: { x: index, y: 1, z: 0 },
        timeSeconds: index / 10,
      }, 0.25, 3)).toBe(true);
    }
    expect(samples.map((sample) => sample.timeSeconds)).toEqual([0.5, 0.6, 0.7]);
  });

  it("rejects non-finite and out-of-order samples without corrupting the trail", () => {
    const samples: BallTrailSample[] = [{
      position: { x: 0, y: 1, z: 0 },
      timeSeconds: 1,
    }];
    expect(appendBallTrailSample(samples, {
      position: { x: Number.NaN, y: 1, z: 0 },
      timeSeconds: 1.1,
    }, 0.3)).toBe(false);
    expect(appendBallTrailSample(samples, {
      position: { x: 1, y: 1, z: 0 },
      timeSeconds: 0.9,
    }, 0.3)).toBe(false);
    expect(samples).toHaveLength(1);
  });

  it("builds a finite, tapered ribbon that fades toward the oldest point", () => {
    const geometry = createBallTrailGeometry(5);
    const samples: BallTrailSample[] = Array.from({ length: 5 }, (_, index) => ({
      position: { x: 0, y: 1 + index * 0.04, z: 4 - index * 0.4 },
      timeSeconds: index * 0.04,
    }));

    expect(updateBallTrailGeometry(
      geometry,
      samples,
      new THREE.Vector3(0, 15, 20),
      0.075,
      0.28,
    )).toBe(5);

    const positions = Array.from(geometry.getAttribute("position").array);
    const colors = Array.from(geometry.getAttribute("color").array);
    const alphas = Array.from(geometry.getAttribute("alpha").array);
    const indices = geometry.getIndex();
    const firstWidth = new THREE.Vector3().fromArray(positions, 0)
      .distanceTo(new THREE.Vector3().fromArray(positions, 3));
    const newestOffset = (samples.length - 1) * 2 * 3;
    const newestWidth = new THREE.Vector3().fromArray(positions, newestOffset)
      .distanceTo(new THREE.Vector3().fromArray(positions, newestOffset + 3));

    expect(indices?.count).toBe(24);
    expect(geometry.drawRange.count).toBe(24);
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(colors.every((channel) => channel === 1)).toBe(true);
    expect(firstWidth).toBeLessThan(newestWidth);
    expect(alphas[0] ?? 0).toBeLessThan(alphas[newestOffset / 3] ?? 0);
    expect(alphas[newestOffset / 3] ?? 0).toBeGreaterThan(0.8);
    geometry.dispose();
  });

  it("hides the ribbon until at least two samples exist", () => {
    const geometry = createBallTrailGeometry(4);
    const sample: BallTrailSample = {
      position: { x: 0, y: 1, z: 0 },
      timeSeconds: 0,
    };

    expect(updateBallTrailGeometry(
      geometry,
      [sample],
      new THREE.Vector3(0, 5, 10),
      0.075,
      0.28,
    )).toBe(0);
    expect(geometry.drawRange.count).toBe(0);
    geometry.dispose();
  });
});
