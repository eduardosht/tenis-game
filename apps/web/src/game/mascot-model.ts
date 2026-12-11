import * as THREE from "three";

/** Rounded bean silhouette, centered on the animation torso pivot. */
export function createBeanBodyGeometry() {
  const profile = [
    [0, -0.59],
    [0.2, -0.57],
    [0.36, -0.48],
    [0.45, -0.3],
    [0.49, -0.05],
    [0.48, 0.2],
    [0.43, 0.42],
    [0.32, 0.57],
    [0.17, 0.65],
    [0, 0.67],
  ].map(([radius, y]) => new THREE.Vector2(radius, y));
  const bottomY = -0.59;
  const bodyLengthScale = 1.25;
  profile.forEach((point) => {
    point.y = bottomY + (point.y - bottomY) * bodyLengthScale;
  });
  const geometry = new THREE.LatheGeometry(profile, 32);
  geometry.computeBoundingBox();
  return geometry;
}

/** Slightly darker sculpted rim behind the inset face panel. */
export function createBeanFaceRimGeometry() {
  const geometry = new THREE.SphereGeometry(1, 28, 20);
  geometry.scale(0.31, 0.3, 0.04);
  geometry.computeBoundingBox();
  return geometry;
}

/** Cream oval face panel, slightly flattened to sit on the front of the body. */
export function createBeanFaceGeometry() {
  const geometry = new THREE.SphereGeometry(1, 28, 20);
  geometry.scale(0.28, 0.27, 0.05);
  geometry.computeBoundingBox();
  return geometry;
}

/** Small upright oval eye used by the bean face. */
export function createBeanEyeGeometry() {
  const geometry = new THREE.SphereGeometry(1, 18, 14);
  geometry.scale(0.037, 0.075, 0.026);
  geometry.computeBoundingBox();
  return geometry;
}

/** Soft palm and short, rounded fingers for the racket grip. */
export function createMascotPalmGeometry() {
  const geometry = new THREE.SphereGeometry(1, 18, 14);
  geometry.scale(0.105, 0.09, 0.072);
  geometry.computeBoundingBox();
  return geometry;
}

export function createMascotFingerGeometry() {
  return new THREE.CapsuleGeometry(0.022, 0.075, 4, 8);
}
