import * as THREE from "three";

export type BallTrailSample = Readonly<{
  position: Readonly<{ x: number; y: number; z: number }>;
  timeSeconds: number;
}>;

export const MAX_BALL_TRAIL_POINTS = 18;

/** Visual-only emphasis from the speed already present in the simulation. */
export function getBallTrailStrength(speed: number, nominalSpeed: number): number {
  if (!Number.isFinite(speed) || !Number.isFinite(nominalSpeed) || nominalSpeed <= 0) return 1;
  return THREE.MathUtils.clamp(speed / nominalSpeed, 0.82, 1.55);
}

/** Keeps visual trail history bounded and rejects invalid or out-of-order samples. */
export function appendBallTrailSample(
  samples: BallTrailSample[],
  sample: BallTrailSample,
  lifetimeSeconds: number,
  maxPoints = MAX_BALL_TRAIL_POINTS,
): boolean {
  if (
    !Number.isFinite(sample.timeSeconds) || sample.timeSeconds < 0 ||
    !Number.isFinite(sample.position.x) ||
    !Number.isFinite(sample.position.y) ||
    !Number.isFinite(sample.position.z) ||
    !Number.isFinite(lifetimeSeconds) || lifetimeSeconds <= 0 ||
    !Number.isSafeInteger(maxPoints) || maxPoints < 2
  ) return false;

  const previous = samples.at(-1);
  if (previous && sample.timeSeconds < previous.timeSeconds) return false;
  samples.push(sample);
  const oldestVisibleTime = sample.timeSeconds - lifetimeSeconds;
  while (samples.length > maxPoints || (samples[0]?.timeSeconds ?? sample.timeSeconds) < oldestVisibleTime) {
    samples.shift();
  }
  return true;
}

const BALL_TRAIL_VERTEX_SHADER = `
  attribute vec3 color;
  attribute float alpha;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = alpha;
    vColor = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BALL_TRAIL_FRAGMENT_SHADER = `
  uniform float opacity;
  uniform vec3 tint;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    gl_FragColor = vec4(vColor * tint, vAlpha * opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Allocates the ribbon once; updates only mutate its preallocated attributes. */
export function createBallTrailGeometry(maxPoints = MAX_BALL_TRAIL_POINTS) {
  const pointCount = Math.max(2, Math.floor(maxPoints));
  const positions = new Float32Array(pointCount * 2 * 3);
  const colors = new Float32Array(pointCount * 2 * 3);
  const alphas = new Float32Array(pointCount * 2);
  const indices = new Uint16Array((pointCount - 1) * 6);

  for (let point = 0; point < pointCount; point += 1) {
    const left = point * 2;
    const right = left + 1;
    colors.set([1, 1, 1], left * 3);
    colors.set([1, 1, 1], right * 3);
    if (point === pointCount - 1) continue;
    const offset = point * 6;
    indices.set([left, right, left + 2, right, right + 2, left + 2], offset);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage),
  );
  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colors, 3).setUsage(THREE.DynamicDrawUsage),
  );
  geometry.setAttribute(
    "alpha",
    new THREE.BufferAttribute(alphas, 1).setUsage(THREE.DynamicDrawUsage),
  );
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.setDrawRange(0, 0);
  geometry.userData.maxPoints = pointCount;
  return geometry;
}

export function tintTrail(material: THREE.ShaderMaterial, curved: boolean, poisoned: boolean) {
  material.uniforms.tint!.value.set(curved ? "#32c9f4" : poisoned ? "#b9ff48" : "#ffffff");
  material.uniforms.opacity!.value = curved || poisoned ? 0.82 : 0.34;
}

export function createBallTrailMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { opacity: { value: 0.34 }, tint: { value: new THREE.Color() } },
    vertexShader: BALL_TRAIL_VERTEX_SHADER,
    fragmentShader: BALL_TRAIL_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

/** Updates a tapered, camera-facing trail with a softer alpha toward its tail. */
export function updateBallTrailGeometry(
  geometry: THREE.BufferGeometry,
  samples: readonly BallTrailSample[],
  cameraPosition: THREE.Vector3,
  widthMeters: number,
  lifetimeSeconds: number,
  strength = 1,
): number {
  const maxPoints = Number(geometry.userData.maxPoints ?? 0);
  const count = Math.min(samples.length, maxPoints);
  const positionAttribute = geometry.getAttribute("position") as THREE.BufferAttribute;
  const alphaAttribute = geometry.getAttribute("alpha") as THREE.BufferAttribute;
  const positions = positionAttribute.array as Float32Array;
  const alphas = alphaAttribute.array as Float32Array;
  const visualStrength = THREE.MathUtils.clamp(Number.isFinite(strength) ? strength : 1, 0.82, 1.55);

  if (count < 2 || maxPoints < 2) {
    geometry.setDrawRange(0, 0);
    return 0;
  }

  const visibleSamples = samples.slice(-count);
  const newestTime = visibleSamples[count - 1]?.timeSeconds ?? 0;
  const tangent = new THREE.Vector3();
  const viewDirection = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const first = new THREE.Vector3();
  const second = new THREE.Vector3();

  for (let index = 0; index < count; index += 1) {
    const sample = visibleSamples[index];
    const previous = visibleSamples[Math.max(0, index - 1)];
    const next = visibleSamples[Math.min(count - 1, index + 1)];
    if (!sample || !previous || !next) continue;

    first.set(sample.position.x, sample.position.y, sample.position.z);
    tangent.set(
      next.position.x - previous.position.x,
      next.position.y - previous.position.y,
      next.position.z - previous.position.z,
    );
    if (tangent.lengthSq() < 1e-8) tangent.set(0, 0, -1);
    tangent.normalize();
    viewDirection.subVectors(cameraPosition, first).normalize();
    side.crossVectors(tangent, viewDirection);
    if (side.lengthSq() < 1e-8) side.crossVectors(tangent, up);
    if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
    side.normalize();

    const age = Math.max(0, newestTime - sample.timeSeconds);
    const remainingLife = Math.max(0, 1 - age / Math.max(0.001, lifetimeSeconds));
    const progress = index / Math.max(1, count - 1);
    const halfWidth = Math.max(0, widthMeters) * visualStrength * (0.12 + progress * 0.88) * 0.5;
    const opacity = remainingLife * (0.22 + progress * 0.78) * (0.86 + (visualStrength - 1) * 0.22);
    const vertex = index * 2;
    const offset = vertex * 3;
    const alpha = opacity;
    second.copy(first).addScaledVector(side, halfWidth);
    positions[offset] = second.x;
    positions[offset + 1] = second.y;
    positions[offset + 2] = second.z;
    alphas[vertex] = alpha;
    second.copy(first).addScaledVector(side, -halfWidth);
    positions[offset + 3] = second.x;
    positions[offset + 4] = second.y;
    positions[offset + 5] = second.z;
    alphas[vertex + 1] = alpha;
  }

  positionAttribute.needsUpdate = true;
  alphaAttribute.needsUpdate = true;
  geometry.setDrawRange(0, (count - 1) * 6);
  geometry.computeBoundingSphere();
  return count;
}
