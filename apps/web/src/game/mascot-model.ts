import * as THREE from "three";

/** Rounded bean silhouette, centered on the animation torso pivot. */
export function createBeanBodyGeometry() {
  const profile = [
    [0, -0.59], [0.17, -0.568], [0.31, -0.51], [0.43, -0.4],
    [0.49, -0.27], [0.505, -0.13], [0.494, 0.02], [0.466, 0.18],
    [0.46, 0.37], [0.47, 0.52], [0.443, 0.68], [0.393, 0.8],
    [0.31, 0.89], [0.21, 0.949], [0.11, 0.98], [0, 0.99],
  ].map(([radius, y]) => new THREE.Vector2(radius, y));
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
  geometry.scale(0.043, 0.088, 0.032);
  geometry.computeBoundingBox();
  return geometry;
}

/** Soft cloth headband with a flat silhouette that wraps the bean's head. */
export function createBeanHeadbandGeometry() {
  // Wider cloth band reads clearly from the rear gameplay camera as well as in menus.
  const geometry = new THREE.TorusGeometry(0.424, 0.096, 12, 48);
  geometry.rotateX(Math.PI / 2);
  geometry.scale(1, 1.13, 1);
  geometry.rotateZ(0.075);
  geometry.computeBoundingBox();
  return geometry;
}

/** Subtle deterministic terrycloth weave for the mascot's white headband. */
export function createTerryclothTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      const loop = ((x * 13 + y * 7) % 11) < 3;
      const fleck = ((x * 17 + y * 29) % 37) === 0;
      const shade = fleck ? 218 : loop ? 255 : 244;
      data[index] = shade;
      data[index + 1] = Math.min(255, shade - 1);
      data[index + 2] = Math.min(255, shade - 7);
      data[index + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 1);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Structured low-top court shoe upper; the long axis points toward the net (-Z). */
export function createBeanShoeGeometry() {
  const stations = [
    { z: 0.255, y: -0.018, rx: 0.025, ry: 0.03 },
    { z: 0.235, y: -0.005, rx: 0.075, ry: 0.052 },
    { z: 0.18, y: 0.004, rx: 0.13, ry: 0.077 },
    { z: 0.08, y: 0.008, rx: 0.168, ry: 0.094 },
    { z: -0.07, y: 0.006, rx: 0.18, ry: 0.092 },
    { z: -0.17, y: -0.002, rx: 0.17, ry: 0.084 },
    { z: -0.245, y: -0.012, rx: 0.135, ry: 0.069 },
    { z: -0.275, y: -0.018, rx: 0.065, ry: 0.046 },
  ];
  return createShoeLoft(stations, 32, 3.4);
}

/** Flat, slightly wider rubber outsole with a defined edge. */
export function createBeanShoeSoleGeometry() {
  return createShoeLoft([
    { z: 0.26, y: -0.071, rx: 0.035, ry: 0.018 },
    { z: 0.235, y: -0.071, rx: 0.105, ry: 0.026 },
    { z: 0.17, y: -0.071, rx: 0.145, ry: 0.028 },
    { z: 0.06, y: -0.071, rx: 0.18, ry: 0.029 },
    { z: -0.08, y: -0.071, rx: 0.19, ry: 0.029 },
    { z: -0.19, y: -0.071, rx: 0.174, ry: 0.028 },
    { z: -0.255, y: -0.071, rx: 0.14, ry: 0.024 },
    { z: -0.285, y: -0.071, rx: 0.07, ry: 0.018 },
  ], 32, 4.4);
}

function createShoeLoft(
  stations: Array<{ z: number; y: number; rx: number; ry: number }>,
  radialSegments: number,
  cornerExponent: number,
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  stations.forEach((station, ring) => {
    for (let segment = 0; segment <= radialSegments; segment += 1) {
      const angle = (segment / radialSegments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const exponent = 2 / cornerExponent;
      const x = Math.sign(cos) * Math.pow(Math.abs(cos), exponent);
      const y = Math.sign(sin) * Math.pow(Math.abs(sin), exponent);
      positions.push(x * station.rx, station.y + y * station.ry, station.z);
      uvs.push(segment / radialSegments, ring / (stations.length - 1));
      if (ring < stations.length - 1 && segment < radialSegments) {
        const a = ring * (radialSegments + 1) + segment;
        const b = a + radialSegments + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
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
