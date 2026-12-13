import { afterEach, describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  createBeanBodyGeometry,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createBeanHeadbandGeometry,
  createBeanShoeGeometry,
  createMascotFingerGeometry,
  createMascotPalmGeometry,
} from "./mascot-model.js";

const geometries: THREE.BufferGeometry[] = [];

function bounds(geometry: THREE.BufferGeometry) {
  geometries.push(geometry);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) throw new Error("Expected generated mascot geometry to have bounds.");
  return box.getSize(new THREE.Vector3());
}

afterEach(() => {
  for (const geometry of geometries.splice(0)) geometry.dispose();
});

describe("rounded mascot model geometry", () => {
  it("creates a vertically elongated, rounded bean body with finite bounds", () => {
    const size = bounds(createBeanBodyGeometry());

    expect(size.x).toBeGreaterThan(0.9);
    expect(size.x).toBeLessThan(1.05);
    expect(size.y).toBeGreaterThan(1.5);
    expect(size.y).toBeLessThan(1.65);
    expect(size.y / size.x).toBeGreaterThan(1.5);
    expect(size.z).toBeCloseTo(size.x, 1);
    expect([size.x, size.y, size.z].every(Number.isFinite)).toBe(true);
  });

  it("keeps an inset face panel framed by a soft rim and proportioned above the eyes", () => {
    const face = bounds(createBeanFaceGeometry());
    const faceRim = bounds(createBeanFaceRimGeometry());
    const eye = bounds(createBeanEyeGeometry());

    expect(face.x).toBeGreaterThan(eye.x * 5);
    expect(face.y).toBeGreaterThan(eye.y * 3);
    expect(face.z).toBeLessThan(face.x * 0.25);
    expect(faceRim.x).toBeGreaterThan(face.x);
    expect(faceRim.y).toBeGreaterThan(face.y);
    expect(eye.y).toBeGreaterThan(eye.x);
  });

  it("uses a soft palm and distinct short finger geometry for the racket grip", () => {
    const palm = bounds(createMascotPalmGeometry());
    const finger = bounds(createMascotFingerGeometry());

    expect(palm.x).toBeGreaterThan(palm.y);
    expect(palm.y).toBeGreaterThan(palm.z);
    expect(finger.y).toBeGreaterThan(finger.x * 2);
  });

  it("creates a wraparound headband and rounded tennis shoe proportions", () => {
    const headband = bounds(createBeanHeadbandGeometry());
    const shoe = bounds(createBeanShoeGeometry());

    expect(headband.x).toBeGreaterThan(0.8);
    expect(headband.y).toBeGreaterThan(0.14);
    expect(headband.z).toBeGreaterThan(0.8);
    expect(shoe.z).toBeGreaterThan(shoe.x);
    expect(shoe.x).toBeGreaterThan(shoe.y);
  });
});
