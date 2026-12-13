import * as THREE from "three";

/** Bend the right elbow away from the ribs, straightening as the grip moves out. */
export function placeRacketElbow(elbow: THREE.Vector3, shoulder: THREE.Vector3, hand: THREE.Vector3) {
  const bend = THREE.MathUtils.clamp(0.35 - shoulder.distanceTo(hand) * 0.31, 0.035, 0.23);
  elbow.lerpVectors(shoulder, hand, 0.5);
  elbow.x += bend;
  elbow.y -= bend * 0.7;
  elbow.z += bend * 0.4 - THREE.MathUtils.smoothstep(shoulder.x - hand.x, 0.2, 0.85) * 0.23;
}

/** Grip center on the wrapped handle, used to keep the player's hand attached. */
export const RACKET_GRIP_ANCHOR = { x: 0, y: -1.01, z: 0.02 } as const;

export function getRacketGripOffset(scale: number) {
  if (!Number.isFinite(scale) || scale <= 0) return { x: 0, y: 0, z: 0 };
  return {
    x: RACKET_GRIP_ANCHOR.x * scale,
    y: RACKET_GRIP_ANCHOR.y * scale,
    z: RACKET_GRIP_ANCHOR.z * scale,
  };
}

/** Position for the scaled racket origin when a scene group is anchored at the hand. */
export function getRacketModelOriginForGrip(scale: number) {
  if (!Number.isFinite(scale) || scale <= 0) return { x: 0, y: 0, z: 0 };
  const grip = getRacketGripOffset(scale);
  return {
    x: -grip.x,
    y: -grip.y,
    z: -grip.z,
  };
}

const HEAD = {
  outerRadiusX: 0.3,
  outerTop: 0.4,
  outerBottom: -0.4,
  innerRadiusX: 0.248,
  innerTop: 0.333,
  innerBottom: -0.333,
} as const;

export function createRacketFrameGeometry() {
  return new THREE.ExtrudeGeometry(createRacketHeadShape(), {
    depth: 0.052,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.009,
    bevelThickness: 0.008,
    curveSegments: 18,
  });
}

export function createRacketHeadShape() {
  return createHeadShape(HEAD);
}

export function createRacketAccentGeometry() {
  return new THREE.ExtrudeGeometry(
    createHeadShape({
      outerRadiusX: 0.292,
      outerTop: 0.392,
      outerBottom: -0.392,
      innerRadiusX: 0.281,
      innerTop: 0.381,
      innerBottom: -0.381,
    }),
    {
      depth: 0.004,
      bevelEnabled: false,
      curveSegments: 18,
    },
  );
}

/** A crossing bed of strings contained by the oval head. */
export function createRacketStringGeometry() {
  const positions: number[] = [];
  const indices: number[] = [];
  const verticalCount = 13;
  const horizontalCount = 17;
  const innerRadiusX = 0.242;
  const innerRadiusY = 0.32;
  const stringZ = 0.061;

  for (let index = 0; index < verticalCount; index += 1) {
    const x = THREE.MathUtils.lerp(-0.215, 0.215, index / (verticalCount - 1));
    const normalizedX = x / innerRadiusX;
    const yExtent = innerRadiusY * Math.sqrt(1 - normalizedX * normalizedX);
    addStringRibbon(positions, indices, x, -yExtent, x, yExtent, stringZ, 0.0035);
  }

  for (let index = 0; index < horizontalCount; index += 1) {
    const y = THREE.MathUtils.lerp(-0.285, 0.285, index / (horizontalCount - 1));
    const normalizedY = y / innerRadiusY;
    const xExtent = innerRadiusX * Math.sqrt(1 - normalizedY * normalizedY);
    addStringRibbon(positions, indices, -xExtent, y, xExtent, y, stringZ + 0.001, 0.0035);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addStringRibbon(positions: number[], indices: number[], x1: number, y1: number, x2: number, y2: number, z: number, width: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const ox = (-dy / length) * width * 0.5;
  const oy = (dx / length) * width * 0.5;
  const base = positions.length / 3;
  positions.push(x1 + ox, y1 + oy, z, x1 - ox, y1 - oy, z, x2 + ox, y2 + oy, z, x2 - ox, y2 - oy, z);
  indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
}

export function createRacketThroatGeometry(side: -1 | 1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.14, -0.28, 0.025),
    new THREE.Vector3(side * 0.115, -0.37, 0.025),
    new THREE.Vector3(side * 0.05, -0.5, 0.02),
    new THREE.Vector3(0, -0.55, 0.02),
  ]);
  return new THREE.TubeGeometry(curve, 20, 0.02, 8, false);
}

export function createRacketHandleGeometry() {
  return new THREE.CylinderGeometry(0.025, 0.028, 0.56, 8, 1, false);
}

/** Raised diagonal tape around the handle, instead of a smooth plain cylinder. */
export function createRacketGripWrapGeometry() {
  const turns = 13;
  const segments = turns * 14;
  const points = Array.from({ length: segments + 1 }, (_, index) => {
    const progress = index / segments;
    const angle = progress * turns * Math.PI * 2;
    const radius = THREE.MathUtils.lerp(0.023, 0.02, progress);
    return new THREE.Vector3(
      Math.cos(angle) * radius,
      -0.53 - progress * 0.53,
      Math.sin(angle) * radius,
    );
  });
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, segments, 0.0035, 6, false);
}

export function createRacketButtCapGeometry() {
  return new THREE.CylinderGeometry(0.025, 0.03, 0.065, 8, 1, false);
}

type HeadDimensions = {
  outerRadiusX: number;
  outerTop: number;
  outerBottom: number;
  innerRadiusX: number;
  innerTop: number;
  innerBottom: number;
};

function createHeadShape(dimensions: HeadDimensions) {
  const shape = new THREE.Shape();
  shape.moveTo(0, dimensions.outerTop);
  shape.bezierCurveTo(
    dimensions.outerRadiusX * 0.67,
    dimensions.outerTop,
    dimensions.outerRadiusX,
    dimensions.outerTop * 0.62,
    dimensions.outerRadiusX,
    0,
  );
  shape.bezierCurveTo(
    dimensions.outerRadiusX,
    dimensions.outerBottom * 0.62,
    dimensions.outerRadiusX * 0.67,
    dimensions.outerBottom,
    0,
    dimensions.outerBottom,
  );
  shape.bezierCurveTo(
    -dimensions.outerRadiusX * 0.67,
    dimensions.outerBottom,
    -dimensions.outerRadiusX,
    dimensions.outerBottom * 0.62,
    -dimensions.outerRadiusX,
    0,
  );
  shape.bezierCurveTo(
    -dimensions.outerRadiusX,
    dimensions.outerTop * 0.62,
    -dimensions.outerRadiusX * 0.67,
    dimensions.outerTop,
    0,
    dimensions.outerTop,
  );

  const opening = new THREE.Path();
  opening.moveTo(0, dimensions.innerTop);
  opening.bezierCurveTo(
    -dimensions.innerRadiusX * 0.67,
    dimensions.innerTop,
    -dimensions.innerRadiusX,
    dimensions.innerTop * 0.62,
    -dimensions.innerRadiusX,
    0,
  );
  opening.bezierCurveTo(
    -dimensions.innerRadiusX,
    dimensions.innerBottom * 0.62,
    -dimensions.innerRadiusX * 0.67,
    dimensions.innerBottom,
    0,
    dimensions.innerBottom,
  );
  opening.bezierCurveTo(
    dimensions.innerRadiusX * 0.67,
    dimensions.innerBottom,
    dimensions.innerRadiusX,
    dimensions.innerBottom * 0.62,
    dimensions.innerRadiusX,
    0,
  );
  opening.bezierCurveTo(
    dimensions.innerRadiusX,
    dimensions.innerTop * 0.62,
    dimensions.innerRadiusX * 0.67,
    dimensions.innerTop,
    0,
    dimensions.innerTop,
  );
  shape.holes.push(opening);
  return shape;
}
