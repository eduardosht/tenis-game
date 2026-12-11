import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  RACKET_GRIP_ANCHOR,
  createRacketAccentGeometry,
  createRacketButtCapGeometry,
  createRacketFrameGeometry,
  createRacketHeadShape,
  createRacketGripWrapGeometry,
  createRacketHandleGeometry,
  createRacketStringGeometry,
  createRacketThroatGeometry,
  getRacketGripOffset,
  getRacketModelOriginForGrip,
} from "./racket-model.js";

function getSize(geometry: { computeBoundingBox: () => void; boundingBox: { getSize: (target: THREE.Vector3) => THREE.Vector3 } | null }) {
  geometry.computeBoundingBox();
  return geometry.boundingBox?.getSize(new THREE.Vector3());
}

describe("provisional conventional racket model", () => {
  it("builds an oval, beveled frame with a finite hollow head", () => {
    expect(createRacketHeadShape().holes).toHaveLength(1);
    const frame = createRacketFrameGeometry();
    const size = getSize(frame);

    expect(size?.x).toBeGreaterThan(0.55);
    expect(size?.x).toBeLessThan(0.65);
    expect(size?.y).toBeGreaterThan(0.75);
    expect(size?.z).toBeGreaterThan(0.04);
    expect(Array.from(frame.getAttribute("position").array).every(Number.isFinite)).toBe(true);
    frame.dispose();
  });

  it("places a fine string bed inside the racket head", () => {
    const strings = createRacketStringGeometry();
    const positions = Array.from(strings.getAttribute("position").array);

    expect(positions.length / 3).toBeGreaterThanOrEqual(60);
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(Math.max(...positions.filter((_, index) => index % 3 === 0))).toBeLessThan(0.25);
    expect(Math.min(...positions.filter((_, index) => index % 3 === 0))).toBeGreaterThan(-0.25);
    expect(Math.max(...positions.filter((_, index) => index % 3 === 1))).toBeLessThan(0.33);
    expect(Math.min(...positions.filter((_, index) => index % 3 === 1))).toBeGreaterThan(-0.33);
    strings.dispose();
  });

  it("adds separate accent, throat, handle, grip wrap and butt cap geometry", () => {
    const accent = createRacketAccentGeometry();
    const leftThroat = createRacketThroatGeometry(-1);
    const rightThroat = createRacketThroatGeometry(1);
    const handle = createRacketHandleGeometry();
    const gripWrap = createRacketGripWrapGeometry();
    const buttCap = createRacketButtCapGeometry();

    expect(getSize(accent)?.x).toBeGreaterThan(0.57);
    expect(getSize(leftThroat)?.y).toBeGreaterThan(0.2);
    expect(getSize(rightThroat)?.y).toBeGreaterThan(0.2);
    expect(getSize(handle)?.y).toBeCloseTo(0.56, 2);
    expect(getSize(gripWrap)?.y).toBeGreaterThan(0.5);
    expect(getSize(buttCap)?.y).toBeCloseTo(0.065, 2);

    for (const geometry of [accent, leftThroat, rightThroat, handle, gripWrap, buttCap]) {
      expect(Array.from(geometry.getAttribute("position").array).every(Number.isFinite)).toBe(true);
      geometry.dispose();
    }
  });

  it("anchors the player's hand inside the wrapped grip", () => {
    expect(RACKET_GRIP_ANCHOR.x).toBe(0);
    expect(RACKET_GRIP_ANCHOR.y).toBeGreaterThan(-1.06);
    expect(RACKET_GRIP_ANCHOR.y).toBeLessThan(-0.84);
    expect(RACKET_GRIP_ANCHOR.z).toBeCloseTo(0.02);
  });

  it("positions a scaled racket model so its grip anchor meets the hand pivot", () => {
    const scale = 0.9;
    const origin = getRacketModelOriginForGrip(scale);
    const grip = getRacketGripOffset(scale);

    expect(origin.x + grip.x).toBeCloseTo(0);
    expect(origin.y + grip.y).toBeCloseTo(0);
    expect(origin.z + grip.z).toBeCloseTo(0);
    expect(getRacketModelOriginForGrip(0).y).toBe(0);
  });
});
