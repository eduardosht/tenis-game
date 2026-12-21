import * as THREE from "three";

// A continuous dome and belly, sampled once for the body, face and cloth.
const profile = new THREE.SplineCurve([
  [0, -0.59], [0.17, -0.565], [0.32, -0.495], [0.435, -0.38],
  [0.495, -0.24], [0.51, -0.09], [0.506, 0.05], [0.498, 0.19],
  [0.496, 0.33], [0.497, 0.49], [0.473, 0.655], [0.414, 0.78],
  [0.31, 0.89], [0.17, 0.962], [0, 0.99],
].map(([radius, y]) => new THREE.Vector2(radius, y))).getPoints(56);

const faceY = 0.316;
const faceWidth = 0.295;
const faceHeight = 0.247;
const bandSlope = 0.115;

function bodyRadius(y: number) {
  const upper = profile.findIndex(point => point.y >= y);
  const a = profile[upper - 1]!;
  const b = profile[upper]!;
  return THREE.MathUtils.lerp(a.x, b.x, (y - a.y) / (b.y - a.y));
}

function frontDepth(x: number, y: number) {
  return Math.sqrt(bodyRadius(y) ** 2 - x * x);
}

export function createBeanBodyGeometry() {
  const geometry = new THREE.LatheGeometry(profile, 64);
  const vertices = geometry.getAttribute("position");
  // Bake soft contact shadows into the mesh, independent of shadow-map quality.
  const colors: number[] = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const d = Math.hypot(x / faceWidth, (y - faceY) / faceHeight);
    const faceShadow = vertices.getZ(i) < 0 ? 0.35 * Math.exp(-(((d - 1) / 0.14) ** 2)) : 0;
    const bandShadow = 0.38 * Math.exp(-(((y - 0.59 - x * bandSlope) / 0.04) ** 2));
    const shade = (1 - faceShadow) * (1 - bandShadow) * (0.62 + 0.38 * THREE.MathUtils.smoothstep(y, -0.6, 0.05));
    colors.push(shade, shade, shade);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeBoundingBox();
  return geometry;
}

// The visible hemisphere hugs the torso. The hidden half closes inside it.
function faceShell(width: number, height: number, relief: number) {
  const shell = new THREE.SphereGeometry(1, 48, 32);
  const position = shell.getAttribute("position");
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    const v = position.getY(i);
    const x = width * position.getX(i);
    const y = faceY + height * v;
    const z = position.getZ(i);
    const shade = 0.78 + 0.22 * THREE.MathUtils.smoothstep(Math.abs(z), 0, 0.62);
    colors.push(shade, shade ** 1.2, shade ** 1.5);
    position.setXYZ(i, x, y, -frontDepth(x, y) - 0.004 + relief * z);
  }
  shell.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shell.computeVertexNormals();
  return shell;
}

export function createBeanFaceRimGeometry() {
  return faceShell(faceWidth + 0.009, faceHeight + 0.009, 0.014);
}

export function createBeanFaceGeometry() {
  return faceShell(faceWidth, faceHeight, 0.048);
}

export function beanEyePose(side: -1 | 1, gazeX = 0, gazeY = 0) {
  const x = side * 0.085 + THREE.MathUtils.clamp(gazeX, -1, 1) * 0.035;
  const y = 0.323 + THREE.MathUtils.clamp(gazeY, -1, 1) * 0.041;
  const depth = frontDepth(x, y);
  return {
    position: [x, y, -depth - 0.048] as const,
    yaw: -Math.atan2(x, depth),
  };
}

export function createBeanEyeGeometry() {
  return new THREE.SphereGeometry(1, 28, 20).scale(0.039, 0.084, 0.025);
}

/** Rounded hems and a broad flat woven center, fitted to the tilted dome. */
export function createBeanHeadbandGeometry() {
  const section: [number, number][] = [
    [-0.014, -0.079], [0.005, -0.091], [0.023, -0.09], [0.035, -0.08],
    [0.04, -0.065], [0.041, -0.042], [0.041, -0.02], [0.041, 0],
    [0.041, 0.02], [0.041, 0.042], [0.04, 0.065], [0.035, 0.08],
    [0.023, 0.09], [0.005, 0.091], [-0.014, 0.079],
  ];
  const band = new THREE.LatheGeometry(section.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const vertices = band.getAttribute("position");
  const uv = band.getAttribute("uv");
  for (let i = 0; i < vertices.count; i++) {
    const angle = uv.getX(i) * Math.PI * 2;
    const [offset, height] = section[i % section.length]!;
    const y = height + 0.5 * bandSlope * Math.sin(angle);
    const radius = bodyRadius(0.68 + y) + offset;
    vertices.setXYZ(i, radius * Math.sin(angle), y, radius * Math.cos(angle));
  }
  band.computeVertexNormals();
  band.computeBoundingBox();
  return band;
}

export function createWristbandGeometry() {
  return new THREE.LatheGeometry([
    [0.066, -0.04], [0.101, -0.05], [0.115, -0.045], [0.122, -0.032],
    [0.123, 0], [0.122, 0.032], [0.115, 0.045], [0.101, 0.05], [0.066, 0.04],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 28);
}

/** Subtle deterministic terrycloth weave for the mascot's white headband. */
export function createTerryclothTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      const loop = ((x + Math.floor(y / 3) * 2) % 4) < 2 && y % 3 !== 0;
      const fleck = ((x * 17 + y * 29) % 37) === 0;
      const shade = fleck ? 203 : loop ? 255 : 232;
      data[index] = shade;
      data[index + 1] = Math.min(255, shade - 1);
      data[index + 2] = Math.min(255, shade - 7);
      data[index + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 0.5);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Structured low-top court shoe upper; the long axis points toward the net (-Z). */
export function createBeanShoeGeometry() {
  return createShoeLoft([
    { z: 0.239, y: 0.022, rx: 0.012, ry: 0.027 },
    { z: 0.229, y: 0.025, rx: 0.064, ry: 0.068 },
    { z: 0.203, y: 0.031, rx: 0.112, ry: 0.089 },
    { z: 0.158, y: 0.04, rx: 0.147, ry: 0.105 },
    { z: 0.083, y: 0.045, rx: 0.16, ry: 0.111 },
    { z: 0, y: 0.032, rx: 0.164, ry: 0.1 },
    { z: -0.095, y: 0.015, rx: 0.176, ry: 0.081 },
    { z: -0.165, y: 0.01, rx: 0.176, ry: 0.075 },
    { z: -0.217, y: 0.008, rx: 0.161, ry: 0.071 },
    { z: -0.263, y: 0.004, rx: 0.128, ry: 0.061 },
    { z: -0.295, y: 0, rx: 0.074, ry: 0.045 },
    { z: -0.307, y: -0.006, rx: 0.008, ry: 0.021 },
  ], 32, 2.5);
}

export function createBeanShoeSoleGeometry() {
  return createShoeLoft([
    [0.249, 0.012], [0.242, 0.059], [0.214, 0.112], [0.165, 0.155],
    [0.08, 0.172], [0, 0.174], [-0.095, 0.187], [-0.165, 0.187],
    [-0.22, 0.173], [-0.267, 0.141], [-0.305, 0.082], [-0.318, 0.012],
  ].map(([z, rx]) => ({ z: z!, rx: rx!, y: -0.055, ry: 0.035 })), 32, 4.5);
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
    for (let segment = 0; segment < radialSegments; segment += 1) {
      const angle = (segment / radialSegments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const exponent = 2 / cornerExponent;
      const x = Math.sign(cos) * Math.pow(Math.abs(cos), exponent);
      const y = Math.sign(sin) * Math.pow(Math.abs(sin), exponent);
      positions.push(x * station.rx, station.y + y * station.ry, station.z);
      // Project the same two stripes onto both curved sides of the upper.
      uvs.push((station.z + 0.32) / 0.6, (station.y + y * station.ry + 0.1) / 0.3);
      if (ring < stations.length - 1) {
        const a = ring * radialSegments + segment;
        const b = ring * radialSegments + (segment + 1) % radialSegments;
        indices.push(a, a + radialSegments, b, b, a + radialSegments, b + radialSegments);
      }
    }
  });
  // Close the toe and heel when the avatar rotates past the camera.
  for (const ring of [0, stations.length - 1]) {
    const station = stations[ring]!;
    const center = positions.length / 3;
    positions.push(0, station.y, station.z);
    uvs.push((station.z + 0.32) / 0.6, (station.y + 0.1) / 0.3);
    for (let i = 0; i < radialSegments; i++) {
      const a = ring * radialSegments + i;
      const b = ring * radialSegments + (i + 1) % radialSegments;
      if (ring === 0) indices.push(center, a, b);
      else indices.push(center, b, a);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute("normal");
  for (let i = 0; i < radialSegments; i++) {
    normals.setXYZ(i, 0, 0, 1);
    normals.setXYZ((stations.length - 1) * radialSegments + i, 0, 0, -1);
  }
  geometry.computeBoundingBox();
  return geometry;
}

export const GRIP_WRIST = new THREE.Vector3(0, 0.023, 0.1);

// The Bean faces -Z. His left arm is at -X and his racket arm is at +X.
export type HandSide = "left" | "right";

export function createMascotPalmGeometry(side: HandSide) {
  if (side === "left") {
    // A continuous wrist and palm. The knuckles widen and flatten toward the digits.
    const sections = [
      new THREE.Vector3(0, -0.147, 0),
      new THREE.Vector3(0.055, -0.142, 0.023),
      new THREE.Vector3(0.088, -0.123, 0.038),
      new THREE.Vector3(0.101, -0.087, 0.052),
      new THREE.Vector3(0.094, -0.05, 0.064),
      new THREE.Vector3(0.081, -0.01, 0.073),
      new THREE.Vector3(0.079, 0.03, 0.075),
      new THREE.Vector3(0.066, 0.06, 0.062),
      new THREE.Vector3(0, 0.075, 0),
    ];
    const rings = new THREE.CatmullRomCurve3(sections).getPoints(32);
    const palm = new THREE.LatheGeometry(rings.map(r => new THREE.Vector2(r.x, r.y)), 32);
    const vertices = palm.getAttribute("position");
    for (let i = 0; i < vertices.count; i++) {
      const r = rings[i % rings.length]!;
      const angle = palm.getAttribute("uv").getX(i) * Math.PI * 2;
      const x = vertices.getX(i);
      const arch = THREE.MathUtils.smoothstep(-r.y, 0.03, 0.12);
      vertices.setY(i, r.y + arch * x * 0.065);
      vertices.setZ(i, r.z * Math.cos(angle) + arch * (0.009 - 1.4 * x * x));
    }
    palm.computeVertexNormals();
    return palm;
  }

  const palm = new THREE.SphereGeometry(1, 32, 24);
  const vertices = palm.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    vertices.setXYZ(i, x * 0.092, 0.05 + y * (0.116 + 0.012 * x), 0.085 + z * 0.063 - 0.016 * x);
  }
  palm.computeVertexNormals();
  return palm;
}

type Point = [number, number, number];

/** Sweep a tapered, closed fingertip along a bent knuckle path. */
function roundedDigit(path: Point[], radius: number, taper = 0.18, rings = 24, sides = 16) {
  const curve = new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
  const capLength = radius / curve.getLength();
  const frames = curve.computeFrenetFrames(4 * rings, false);
  const digit = new THREE.SphereGeometry(1, sides, rings);
  const vertices = digit.getAttribute("position");
  const p = new THREE.Vector3();
  for (let ring = 0; ring <= rings; ring++) {
    // Sample the hemispherical ends more densely than the straight phalanges.
    const fraction = ring / rings;
    const t = (1 - Math.cos(Math.PI * fraction)) / 2;
    const center = curve.getPointAt(t);
    const frame = Math.round(t * 4 * rings);
    const cap = Math.min(1, t / capLength, (1 - t) / capLength);
    const thickness = radius * (1 - t * taper) * Math.sqrt(1 - (1 - cap) ** 2);
    for (let j = 0; j <= sides; j++) {
      const angle = -j * Math.PI * 2 / sides;
      p.copy(center)
        .addScaledVector(frames.normals[frame]!, Math.cos(angle) * thickness)
        .addScaledVector(frames.binormals[frame]!, Math.sin(angle) * thickness);
      vertices.setXYZ(ring * (sides + 1) + j, p.x, p.y, p.z);
    }
  }
  digit.computeVertexNormals();
  // Duplicate vertices on the UV seam should shade as one continuous finger.
  const normals = digit.getAttribute("normal");
  for (let ring = 0; ring <= rings; ring++) {
    const start = ring * (sides + 1);
    const end = start + sides;
    if (ring === 0 || ring === rings) {
      p.copy(frames.tangents[ring * 4]!).multiplyScalar(ring === 0 ? -1 : 1);
      for (let j = start; j <= end; j++) normals.setXYZ(j, p.x, p.y, p.z);
      continue;
    }
    p.fromBufferAttribute(normals, start).add(new THREE.Vector3().fromBufferAttribute(normals, end)).normalize();
    normals.setXYZ(start, p.x, p.y, p.z);
    normals.setXYZ(end, p.x, p.y, p.z);
  }
  return digit;
}

/** Index through little finger, then the opposing thumb. */
export function createMascotFingers(side: HandSide, curl = 0) {
  if (side === "left") {
    // The palm faces -Z. Keep each root fixed while the pads travel in
    // an arc around the knuckles, then bring the thumb across the index.
    const t = THREE.MathUtils.clamp(curl, 0, 1);
    const bend = Math.sin(Math.PI * t);
    const mix = (open: number, closed: number) => THREE.MathUtils.lerp(open, closed, t);
    const fingers = [
      { x: -0.067, length: 0.234, depth: 0.036, radius: 0.027, tip: -0.104 },
      { x: -0.02, length: 0.252, depth: 0.045, radius: 0.028, tip: -0.079 },
      { x: 0.028, length: 0.233, depth: 0.055, radius: 0.026, tip: -0.078 },
      { x: 0.071, length: 0.199, depth: 0.061, radius: 0.022, tip: -0.092 },
    ].map(({ x, length, depth, radius, tip }) => {
      const scale = length / 0.252;
      return roundedDigit([
        [x * 0.81, -0.067, 0.01],
        [x, -0.119, 0.009],
        [x * mix(1.05, 1), mix(-length * 0.73, -0.12 - 0.053 * scale), mix(0.001, -0.018)],
        [x * mix(1.08, 1), mix(-length * 0.91, -0.113 - 0.048 * scale),
          mix(-depth * 0.45, -0.076 * scale) - 0.009 * bend],
        [x * mix(1.06, 0.93), mix(-length, tip) - 0.023 * bend,
          mix(-depth, -0.078 * scale) - 0.045 * scale * bend],
      ], radius);
    });
    fingers.push(roundedDigit([
      [-0.032, -0.032, -0.006], [-0.073, -0.057, -0.022],
      [mix(-0.101, -0.098), -0.084, mix(-0.044, -0.069)],
      [mix(-0.122, -0.077), -0.11, mix(-0.063, -0.109)],
      [mix(-0.128, -0.015), mix(-0.143, -0.116), mix(-0.077, -0.111) - 0.018 * bend],
    ], 0.038, 0.34));
    return fingers;
  }

  // The handle runs along +Y. The right index sits nearest the strings.
  // Round the knuckles over +X and stagger the tips on the other side.
  const fingers = [
    { y: 0.13, radius: 0.031, reach: 0.018 },
    { y: 0.075, radius: 0.032, reach: 0.035 },
    { y: 0.022, radius: 0.03, reach: 0.021 },
    { y: -0.024, radius: 0.026, reach: -0.003 },
  ].map(({ y, radius, reach }) => roundedDigit([
    [0.008, y - 0.009, 0.092], [0.055, y, 0.057],
    [0.056, y, -0.005], [0.027, y - 0.005, -0.049],
    [-0.029, y - 0.013, -0.052], [-0.055, y - 0.016, -0.034],
    [-0.06, y - 0.017, reach],
  ], radius, 0.15));
  fingers.push(roundedDigit([
    [-0.015, 0.058, 0.085], [-0.059, 0.078, 0.055],
    [-0.076, 0.098, 0.01], [-0.073, 0.098, -0.048],
    [-0.041, 0.083, -0.083], [0.024, 0.047, -0.086],
  ], 0.041, 0.28));
  return fingers;
}

/** Bake the half curl as well as the fist so the pads curve around the palm. */
export function createTrainingFreeFingers() {
  const fingers = createMascotFingers("left");
  const normal = new THREE.Vector3(), knuckle = new THREE.Vector3();
  // Shade the finger roots into the palm while retaining individual pads.
  function blendRoots(finger: THREE.BufferGeometry) {
    const positions = finger.getAttribute("position");
    const normals = finger.getAttribute("normal");
    for (let i = 0; i < positions.count; i++) {
      const { x, y, z } = knuckle.fromBufferAttribute(positions, i);
      const blend = THREE.MathUtils.smoothstep(y, -0.168, -0.098)
        * THREE.MathUtils.smoothstep(z, -0.065, -0.009);
      knuckle.set(x, y + 0.062, z * 2.6).normalize();
      normal.fromBufferAttribute(normals, i).lerp(knuckle, blend).normalize();
      normals.setXYZ(i, normal.x, normal.y, normal.z);
    }
  }
  fingers.forEach(blendRoots);
  for (const curl of [0.5, 1]) {
    const targets = createMascotFingers("left", curl);
    for (const [i, target] of targets.entries()) {
      blendRoots(target);
      const morphs = fingers[i]!.morphAttributes;
      (morphs.position ??= []).push(target.getAttribute("position"));
      (morphs.normal ??= []).push(target.getAttribute("normal"));
      target.dispose();
    }
  }
  return fingers;
}

// Inside the fleshy heel, leaving room for the forearm under the cuff.
export const TRAINING_GRIP_WRIST = new THREE.Vector3(0.045, 0.054, 0.076);

// Rotation about the shaft that brings the heel in line with the wrist.
export const TRAINING_GRIP_YAW = 0.71;

/** Closed right hand for the training player. The handle runs along local Y. */
export function createTrainingGrip() {
  // Cup the palm over the back of the handle. The thumb side is fuller.
  const palm = new THREE.SphereGeometry(1, 48, 32);
  const points = palm.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const width = 1 + 0.32 * y * y;
    const side = x * width;
    const heel = THREE.MathUtils.smoothstep(z, -0.8, 0.6);
    const cup = (0.064 - 0.022 * side) * side * side;
    points.setXYZ(i, 0.102 * side - 0.01 * heel, 0.053 + 0.102 * y,
      0.084 + (0.062 + 0.031 * heel) * z * width - cup * (1 - heel));
  }
  palm.computeVertexNormals();

  // From the strings towards the butt cap. Stagger the knuckles and
  // shorten the return of the index and little finger around the tape.
  const fingers = [
    { y: 0.12, radius: 0.031, reach: 0.011, rise: 0.007 },
    { y: 0.07, radius: 0.033, reach: -0.008, rise: 0 },
    { y: 0.022, radius: 0.031, reach: -0.003, rise: -0.002 },
    { y: -0.021, radius: 0.026, reach: 0.009, rise: -0.001 },
  ].map(({ y, radius, reach, rise }) => {
    const r = 0.02 + radius;
    return roundedDigit([
      [0.018, 0.01 + y * 0.8, 0.083], [r, 0.005 + y * 0.9, 0.048],
      [r + 0.001, y, 0], [r * 0.82, y + rise, -0.033],
      [reach, y + rise, -0.058],
    ], radius, 0.1, 28, 24);
  });
  // The thumb rises from the opposite side, meeting the index at the tape.
  fingers.push(roundedDigit([
    [-0.024, 0.01, 0.071], [-0.065, 0.05, 0.022],
    [-0.062, 0.088, -0.018], [-0.043, 0.115, -0.046],
    [0.008, 0.124, -0.06],
  ], 0.047, 0.34, 28, 24));

  // Blend the knuckles into the back of the hand, keeping each pad distinct.
  const normal = new THREE.Vector3(), back = new THREE.Vector3();
  for (const part of [palm, ...fingers]) {
    const positions = part.getAttribute("position");
    const normals = part.getAttribute("normal");
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const weight = THREE.MathUtils.smoothstep(z, -0.05, 0.021);
      back.set(x, y - 0.053, z - 0.027).normalize();
      normal.fromBufferAttribute(normals, i).lerp(back, weight).normalize();
      normals.setXYZ(i, normal.x, normal.y, normal.z);
    }
    part.rotateY(TRAINING_GRIP_YAW);
  }
  return { palm, fingers };
}
