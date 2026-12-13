import * as THREE from "three";

export type ContactTransform = Readonly<{
  position: Readonly<{ x: number; y: number; z: number }>;
  rotation: Readonly<{ x: number; y: number; z: number; w: number }>;
}>;

export type ContactVector = Readonly<{ x: number; y: number; z: number }>;

/** Checks whether the ball's fixed-step path crosses the racket sensor volume. */
export function sweptBallTouchesRacket(
  previousBall: ContactVector,
  currentBall: ContactVector,
  previousRacket: ContactTransform,
  currentRacket: ContactTransform,
  halfExtents: ContactVector,
  ballRadius: number,
): boolean {
  const previousLocal = toRacketSpace(previousBall, previousRacket);
  const currentLocal = toRacketSpace(currentBall, currentRacket);
  const extents = {
    x: halfExtents.x + ballRadius,
    y: halfExtents.y + ballRadius,
    z: halfExtents.z + ballRadius,
  };
  let tMin = 0;
  let tMax = 1;

  for (const axis of ["x", "y", "z"] as const) {
    const start = previousLocal[axis];
    const delta = currentLocal[axis] - start;
    const extent = extents[axis];
    if (Math.abs(delta) < Number.EPSILON) {
      if (start < -extent || start > extent) return false;
      continue;
    }

    const entry = (-extent - start) / delta;
    const exit = (extent - start) / delta;
    tMin = Math.max(tMin, Math.min(entry, exit));
    tMax = Math.min(tMax, Math.max(entry, exit));
    if (tMin > tMax) return false;
  }

  return true;
}

function toRacketSpace(point: ContactVector, transform: ContactTransform): THREE.Vector3 {
  return new THREE.Vector3(
    point.x - transform.position.x,
    point.y - transform.position.y,
    point.z - transform.position.z,
  ).applyQuaternion(new THREE.Quaternion(
    transform.rotation.x,
    transform.rotation.y,
    transform.rotation.z,
    transform.rotation.w,
  ).invert());
}
