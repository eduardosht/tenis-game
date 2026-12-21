import { BufferAttribute, BufferGeometry, DynamicDrawUsage, MathUtils, Vector3 } from "three";

export const SIDES = 16;
const STRAIGHT = 4;
const BEND = 10;
const LAST = 2 * STRAIGHT + BEND;
const circle = Array.from({ length: SIDES }, (_, i) => {
  const angle = 2 * Math.PI * i / SIDES;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});

export function createLimbGeometry(compact = false) {
  const sides = compact ? SIDES / 2 : SIDES;
  const geometry = new BufferGeometry();
  const count = (LAST + 1) * sides;
  for (const attribute of ["position", "normal"]) {
    geometry.setAttribute(attribute, new BufferAttribute(new Float32Array(count * 3), 3)
      .setUsage(DynamicDrawUsage));
  }
  const indices: number[] = [];
  for (let ring = 0; ring < LAST; ring++) {
    for (let i = 0; i < sides; i++) {
      const a = ring * sides + i;
      const b = ring * sides + (i + 1) % sides;
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  geometry.setIndex(indices);
  return geometry;
}

// Temporary vectors only, never retained by a mesh or shared between frames.
const incoming = new Vector3(), outgoing = new Vector3(), pivot = new Vector3();
const center = new Vector3(), tangent = new Vector3(), normal = new Vector3(), binormal = new Vector3();
const enter = new Vector3(), exit = new Vector3(), origin = new Vector3(), axis = new Vector3();
const midpoint = new Vector3();
const EPSILON = 1e-6;

/** Round a two-segment chain with a tangent circular arc at the joint. */
export function updateLimbGeometry(
  geometry: BufferGeometry,
  start: Vector3,
  joint: Vector3,
  end: Vector3,
  kind: "arm" | "leg",
  endTangent?: Vector3,
) {
  const arm = kind === "arm";
  const radius = arm ? 0.108 : 0.123;
  const vertices = geometry.getAttribute("position");
  const sides = vertices.count / (LAST + 1);
  midpoint.lerpVectors(start, end, 0.5);
  let trim = 0, angle = 0, arcRadius = 0;
  // A centerline tighter than the tube would fold its inside surface over
  // itself. Bring just the bend inward, leaving both anchors untouched.
  let safe = 0, unsafe = 1;
  const iterations = 10;
  for (let attempt = 0; attempt <= iterations; attempt++) {
    const fraction = attempt === 0 ? 1 : attempt === iterations ? safe : (safe + unsafe) / 2;
    pivot.lerpVectors(midpoint, joint, fraction);
    incoming.subVectors(pivot, start);
    outgoing.subVectors(end, pivot);
    trim = 0.75 * Math.min(incoming.length(), outgoing.length());
    incoming.normalize();
    outgoing.normalize();
    angle = Math.acos(MathUtils.clamp(incoming.dot(outgoing), -1, 1));
    arcRadius = trim / Math.tan(angle / 2);
    if (trim > EPSILON && arcRadius >= radius * 1.05) {
      if (attempt === 0) break;
      safe = fraction;
    } else {
      unsafe = fraction;
    }
  }
  if (angle < 0.001 || trim < EPSILON || arcRadius <= radius) {
    angle = 0;
    incoming.subVectors(end, start).normalize();
    if (!incoming.lengthSq()) incoming.set(0, -1, 0);
  } else {
    axis.crossVectors(incoming, outgoing).normalize();
    enter.copy(pivot).addScaledVector(incoming, -trim);
    exit.copy(pivot).addScaledVector(outgoing, trim);
    origin.crossVectors(axis, incoming).multiplyScalar(arcRadius).add(enter);
  }

  // Transport the first cross-section along the arc without accumulating twist.
  if (Math.abs(incoming.x) < 0.9) normal.set(1, 0, 0);
  else normal.set(0, 1, 0);
  normal.addScaledVector(incoming, -normal.dot(incoming)).normalize();
  tangent.copy(incoming);
  for (let ring = 0; ring <= LAST; ring++) {
    const t = ring / LAST;
    if (angle === 0) {
      center.lerpVectors(start, end, t);
    } else if (ring <= STRAIGHT) {
      center.lerpVectors(start, enter, ring / STRAIGHT);
    } else if (ring <= STRAIGHT + BEND) {
      center.subVectors(enter, origin).applyAxisAngle(axis, angle * (ring - STRAIGHT) / BEND).add(origin);
      tangent.applyAxisAngle(axis, angle / BEND);
      normal.applyAxisAngle(axis, angle / BEND);
    } else {
      center.lerpVectors(exit, end, (ring - STRAIGHT - BEND) / STRAIGHT);
    }
    binormal.crossVectors(tangent, normal);
    const r = radius - (arm ? 0.026 : 0.028) * MathUtils.smoothstep(t, 0.27, 1);
    for (let i = 0; i < sides; i++) {
      const { x, y } = circle[i * (SIDES / sides)]!;
      vertices.setXYZ(ring * sides + i,
        center.x + r * (normal.x * x + binormal.x * y),
        center.y + r * (normal.y * x + binormal.y * y),
        center.z + r * (normal.z * x + binormal.z * y));
    }
  }
  endTangent?.copy(tangent).normalize();
  vertices.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}
