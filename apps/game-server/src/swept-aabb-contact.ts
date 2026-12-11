import type { Vector3 } from "@tennis-duel/game-core";

export type Aabb3 = Readonly<{
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}>;

/** Returns the earliest segment fraction that enters a box, or null when the segment misses it. */
export function getSegmentAabbContactFraction(
  start: Vector3,
  end: Vector3,
  bounds: Aabb3,
): number | null {
  let entry = 0;
  let exit = 1;

  for (const axis of ["x", "y", "z"] as const) {
    const origin = start[axis];
    const delta = end[axis] - origin;
    const min = bounds[`min${axis.toUpperCase()}` as "minX" | "minY" | "minZ"];
    const max = bounds[`max${axis.toUpperCase()}` as "maxX" | "maxY" | "maxZ"];

    if (Math.abs(delta) < Number.EPSILON) {
      if (origin < min || origin > max) return null;
      continue;
    }

    let near = (min - origin) / delta;
    let far = (max - origin) / delta;
    if (near > far) [near, far] = [far, near];
    entry = Math.max(entry, near);
    exit = Math.min(exit, far);
    if (entry > exit) return null;
  }

  return entry >= 0 && entry <= 1 ? entry : null;
}
