import { expect, it } from "vitest";
import { Vector3 } from "three";
import { createLimbGeometry, updateLimbGeometry, SIDES } from "./bean-limb";

it("keeps the full curve and wrist tangent with half the radial samples for lobby and partner", () => {
  const full = createLimbGeometry();
  const compact = createLimbGeometry(true);
  const tangents = [new Vector3(), new Vector3()];
  for (const [i, geometry] of [full, compact].entries()) {
    updateLimbGeometry(geometry, new Vector3(0, 0.5, 0), new Vector3(0.2, 0.3, -0.1),
      new Vector3(0.3, 0.4, -0.4), "arm", tangents[i]);
    expect(Array.from(geometry.getAttribute("normal").array).every(Number.isFinite)).toBe(true);
  }
  const a = full.getAttribute("position");
  const b = compact.getAttribute("position");
  expect(b.count * 2).toBe(a.count);
  for (let i = 0; i < b.count; i++) {
    expect(new Vector3().fromBufferAttribute(b, i).distanceTo(
      new Vector3().fromBufferAttribute(a, i * 2),
    )).toBeLessThan(1e-6);
  }
  expect(tangents[0]!.distanceTo(tangents[1]!)).toBeLessThan(1e-6);
  full.dispose();
  compact.dispose();
});

it("keeps a continuous indexed surface and finite normals even when joints coincide", () => {
  const geometry = createLimbGeometry();
  const positions = geometry.getAttribute("position");
  const buffer = positions.array;
  const index = geometry.index;
  const start = new Vector3(0.21, 0.43, -0.1);
  const end = new Vector3(0.45, 0.1, -0.5);
  const center = (first: number) => {
    const result = new Vector3();
    for (let i = 0; i < SIDES; i++) result.add(new Vector3().fromBufferAttribute(positions, first + i));
    return result.divideScalar(SIDES);
  };
  for (const joint of [start.clone().lerp(end, 0.5), new Vector3(0.49, 0.28, -0.62), start, end]) {
    updateLimbGeometry(geometry, start, joint, end, "leg");
    expect(center(0).distanceTo(start)).toBeLessThan(1e-6);
    expect(center(positions.count - SIDES).distanceTo(end)).toBeLessThan(1e-6);
    expect(geometry.getAttribute("position").array).toBe(buffer);
    expect(geometry.index).toBe(index);
    expect(Array.from(buffer).every(Number.isFinite)).toBe(true);
    expect(Array.from(geometry.getAttribute("normal").array).every(Number.isFinite)).toBe(true);
    expect(geometry.boundingSphere?.containsPoint(end)).toBe(true);
  }
  updateLimbGeometry(geometry, end, end, end, "arm");
  expect(Array.from(buffer).every(Number.isFinite)).toBe(true);
  expect(Array.from(geometry.getAttribute("normal").array).every(Number.isFinite)).toBe(true);
  geometry.dispose();
});

it("preserves volume through flexion and keeps adjacent rings aligned across extension", () => {
  const geometry = createLimbGeometry();
  const positions = geometry.getAttribute("position");
  const start = new Vector3(0, 0.7, 0);
  const end = new Vector3(0, 0.1, 0);
  const point = (i: number) => new Vector3().fromBufferAttribute(positions, i);
  for (const bend of [-0.28, -0.001, 0, 0.001, 0.28]) {
    updateLimbGeometry(geometry, start, new Vector3(bend, 0.4, 0), end, "arm");
    for (let i = 0; i < positions.count; i += SIDES) {
      const radius = point(i).sub(point(i + SIDES / 2)).multiplyScalar(0.5);
      expect(radius.length()).toBeGreaterThan(0.07);
      if (i) expect(radius.dot(point(i - SIDES).sub(point(i - SIDES / 2)))).toBeGreaterThan(0);
    }
  }
  geometry.dispose();
});

it("rounds the inside continuously as the elbow reaches the minimum safe radius", () => {
  const geometry = createLimbGeometry();
  const positions = geometry.getAttribute("position");
  const middle = (positions.count - SIDES) / 2;
  const start = new Vector3(0, 0.22, 0);
  const end = new Vector3(0, 0, 0);
  let previous = 0;
  for (let i = 1; i <= 400; i++) {
    updateLimbGeometry(geometry, start, new Vector3(i * 0.001, 0.075, 0), end, "arm");
    const x = (positions.getX(middle) + positions.getX(middle + SIDES / 2)) / 2;
    expect(Math.abs(x - previous)).toBeLessThan(0.003);
    previous = x;
  }
  geometry.dispose();
});

it("aligns the wristband to the actual final tangent after limiting a tight bend", () => {
  const geometry = createLimbGeometry();
  const direction = new Vector3();
  updateLimbGeometry(geometry, new Vector3(0, 0.15, 0), new Vector3(0.22, 0.09, 0),
    new Vector3(0, 0, 0), "arm", direction);
  const positions = geometry.getAttribute("position");
  const delta = new Vector3();
  for (let i = positions.count - SIDES; i < positions.count; i++) {
    delta.add(new Vector3().fromBufferAttribute(positions, i));
    delta.sub(new Vector3().fromBufferAttribute(positions, i - SIDES));
  }
  expect(direction.dot(delta.normalize())).toBeCloseTo(1, 5);
  geometry.dispose();
});
