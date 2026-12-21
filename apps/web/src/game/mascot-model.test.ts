import { afterEach, describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  createBeanBodyGeometry,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createBeanHeadbandGeometry,
  createBeanShoeGeometry,
  createBeanShoeSoleGeometry,
  createWristbandGeometry,
  beanEyePose,
  createMascotFingers,
  createTrainingFreeFingers,
  createTrainingGrip,
  TRAINING_GRIP_YAW,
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

// Compare the same cross section, independent of the finger's sideways spread.
function diameter(finger: THREE.SphereGeometry) {
  const { widthSegments, heightSegments } = finger.parameters;
  const start = (widthSegments + 1) * (heightSegments / 2);
  const vertices = finger.getAttribute("position");
  const a = new THREE.Vector3().fromBufferAttribute(vertices, start);
  const b = new THREE.Vector3().fromBufferAttribute(vertices, start + widthSegments / 2);
  return a.distanceTo(b);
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
    expect(face.y).toBeGreaterThan(eye.y * 2.5);
    expect(face.z).toBeLessThan(face.x * 0.35);
    expect(faceRim.x).toBeGreaterThan(face.x);
    expect(faceRim.y).toBeGreaterThan(face.y);
    expect(eye.y).toBeGreaterThan(eye.x);
  });

  it("keeps both eyes in front of the curved panel and torso throughout the gaze range", () => {
    const parts = [createBeanBodyGeometry(), createBeanFaceRimGeometry(), createBeanFaceGeometry(), createBeanEyeGeometry()];
    geometries.push(...parts);
    const material = new THREE.MeshBasicMaterial();
    const meshes = parts.map(part => new THREE.Mesh(part, material));
    const eye = meshes[3]!;
    for (const side of [-1, 1] as const) {
      for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
        const pose = beanEyePose(side, x, y);
        eye.position.set(...pose.position);
        eye.rotation.y = pose.yaw;
        eye.updateMatrixWorld();
        const ray = new THREE.Raycaster(new THREE.Vector3(eye.position.x, eye.position.y, -2), new THREE.Vector3(0, 0, 1));
        const distances = meshes.map(mesh => ray.intersectObject(mesh)[0]!.distance);
        const [body, rim, panel, pupil] = distances;
        expect(pupil!).toBeLessThan(panel! - 0.015);
        expect(panel!).toBeLessThan(rim!);
        expect(rim!).toBeLessThan(body!);
      }
    }
    material.dispose();
  });

  it("keeps the narrow trim clear of the tilted headband and spaces the eyes within the oval", () => {
    const face = bounds(createBeanFaceGeometry());
    const rim = createBeanFaceRimGeometry();
    const size = bounds(rim);
    expect(size.x - face.x).toBeLessThan(0.025);
    const eyes = beanEyePose(1).position[0] - beanEyePose(-1).position[0];
    expect(eyes / face.x).toBeGreaterThan(0.25);
    expect(eyes / face.x).toBeLessThan(0.32);
    const band = createBeanHeadbandGeometry();
    geometries.push(band);
    const cloth = band.getAttribute("position");
    const panel = rim.getAttribute("position");
    for (let i = 0; i < cloth.count; i++) {
      if (cloth.getZ(i) >= 0) continue;
      let top = -Infinity;
      for (let j = 0; j < panel.count; j++) {
        if (Math.abs(panel.getX(j) - cloth.getX(i)) < 0.015) top = Math.max(top, panel.getY(j));
      }
      expect(0.68 + cloth.getY(i)).toBeGreaterThan(top);
    }
  });

  it("places the left thumb outside the index with fingers down and palm facing -Z", () => {
    const palm = bounds(createMascotPalmGeometry("left"));
    const fingers = createMascotFingers("left");
    expect(fingers).toHaveLength(5);
    const box = (i: number) => {
      const finger = fingers[i]!;
      bounds(finger);
      return finger.boundingBox!;
    };
    const index = box(0);
    const middle = box(1);
    const ring = box(2);
    const little = box(3);
    const thumb = box(4);
    expect(thumb.min.x).toBeLessThan(-palm.x / 2);
    expect(thumb.max.x).toBeLessThan(0);
    expect(index.min.x).toBeLessThan(middle.min.x);
    expect(middle.min.x).toBeLessThan(ring.min.x);
    expect(ring.min.x).toBeLessThan(little.min.x);
    expect(middle.min.y).toBeLessThan(Math.min(index.min.y, ring.min.y));
    expect(little.min.y).toBeGreaterThan(Math.max(index.min.y, ring.min.y));
    expect(thumb.min.y).toBeGreaterThan(little.min.y);
    expect(diameter(fingers[3]!)).toBeLessThan(diameter(fingers[1]!));
    for (const finger of fingers.slice(0, 4)) {
      const path = finger.getAttribute("position");
      expect(path.getZ(path.count - 1)).toBeLessThan(path.getZ(0));
    }
  });

  it("wraps four bent fingers and an opposing thumb around the shaft", () => {
    const palm = bounds(createMascotPalmGeometry("right"));
    expect(palm.y).toBeGreaterThan(palm.z);
    const fingers = createMascotFingers("right");
    expect(fingers).toHaveLength(5);
    const boxes = fingers.map(finger => {
      bounds(finger);
      expect(Array.from(finger.getAttribute("position").array).every(Number.isFinite)).toBe(true);
      return finger.boundingBox!;
    });
    for (const [index, box] of boxes.slice(0, 4).entries()) {
      expect(box.min.z).toBeLessThan(-0.04);
      expect(box.max.z).toBeGreaterThan(0.04);
      expect(box.min.x).toBeLessThan(-0.03);
      expect(box.max.x).toBeGreaterThan(0.05);
      if (index) expect(box.max.y).toBeLessThan(boxes[index - 1]!.max.y);
    }
    // From the right palm the fingers curl around +X, the thumb around -X.
    for (const [i, finger] of fingers.entries()) {
      const path = finger.getAttribute("position");
      const start = new THREE.Vector3().fromBufferAttribute(path, 0);
      const end = new THREE.Vector3().fromBufferAttribute(path, path.count - 1);
      expect(start.z).toBeGreaterThan(0);
      if (i === 4) expect(end.x).toBeGreaterThan(0);
      else expect(end.x).toBeLessThan(0);
    }
    expect(diameter(fingers[3]!)).toBeLessThan(diameter(fingers[1]!));
    expect(boxes[4]!.min.x).toBeLessThan(boxes[0]!.min.x);
    expect(boxes[4]!.min.z).toBeLessThan(boxes[0]!.min.z);
  });

  it("opposes a raised thumb to the index and staggers the curled fingertips", () => {
    const { palm, fingers } = createTrainingGrip();
    geometries.push(palm, ...fingers);
    const tips = fingers.map(finger => {
      const points = finger.rotateY(-TRAINING_GRIP_YAW).getAttribute("position");
      const base = new THREE.Vector3().fromBufferAttribute(points, 0);
      const tip = new THREE.Vector3().fromBufferAttribute(points, points.count - 1);
      expect(base.z).toBeGreaterThan(0.04);
      expect(tip.z).toBeLessThan(-0.035);
      return tip;
    });
    const [index, middle, ring, little, thumb] = tips;
    expect(thumb!.y).toBeGreaterThan(middle!.y);
    expect(thumb!.y).toBeLessThanOrEqual(index!.y);
    expect(thumb!.distanceTo(index!)).toBeLessThan(0.012);
    expect(thumb!.distanceTo(little!)).toBeGreaterThan(0.1);
    expect(middle!.x).toBeLessThan(ring!.x);
    expect(ring!.x).toBeLessThan(little!.x - 0.008);
    expect(middle!.x).toBeLessThan(index!.x - 0.012);
  });

  it("tapers the training fingers from the middle to the little finger", () => {
    const { palm, fingers } = createTrainingGrip();
    geometries.push(palm, ...fingers);
    const widths = fingers.map(diameter);
    expect(widths[0]).toBeLessThan(widths[1]!);
    expect(widths[2]).toBeLessThan(widths[1]!);
    expect(widths[3]).toBeLessThan(widths[2]! * 0.9);
    expect(widths[3]).toBeGreaterThan(widths[1]! * 0.7);
    expect(widths[4]).toBeGreaterThan(widths[1]!);
  });

  it("keeps each digit and palm in contact with the wrapped handle while clearing its core", () => {
    const { palm, fingers } = createTrainingGrip();
    geometries.push(palm, ...fingers);
    for (const part of [palm, ...fingers]) {
      const points = part.getAttribute("position");
      let nearest = Infinity;
      for (let i = 0; i < points.count; i++) {
        nearest = Math.min(nearest, Math.hypot(points.getX(i), points.getZ(i)));
      }
      // The octagonal handle has a local radius of about 0.023–0.025 at training scale.
      expect(nearest).toBeGreaterThan(0.02);
      expect(nearest).toBeLessThan(0.023);
    }
  });

  it("closes the training grip around the handle from index to little finger", () => {
    const { palm, fingers } = createTrainingGrip();
    geometries.push(palm, ...fingers);
    expect(fingers).toHaveLength(5);
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const parts = [palm, ...fingers].map(g => new THREE.Mesh(g, material));
    const ray = new THREE.Raycaster();
    // The back stays closed, but a strip of tape is visible under the thumb.
    for (const y of [-0.025, 0, 0.025, 0.05, 0.075, 0.105, 0.13]) {
      for (let i = -3; i <= 6; i++) {
        const angle = TRAINING_GRIP_YAW + i * Math.PI / 12;
        ray.set(new THREE.Vector3(0, y, 0), new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)));
        const hits = ray.intersectObjects(parts);
        expect(hits.at(-1)?.distance).toBeGreaterThan(0.05);
      }
      if (y <= 0.05) {
        const angle = TRAINING_GRIP_YAW + Math.PI + 0.5;
        ray.set(new THREE.Vector3(0, y, 0), new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)));
        expect(ray.intersectObjects(parts)).toHaveLength(0);
      }
    }
    material.dispose();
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

  it("fits the cuff over the arm and closes the shoe from every viewing angle", () => {
    const cuff = bounds(createWristbandGeometry());
    expect(cuff.x).toBeGreaterThan(0.21);
    expect(cuff.y).toBeLessThan(cuff.x / 2);
    for (const part of [createBeanShoeGeometry(), createBeanShoeSoleGeometry()]) {
      geometries.push(part);
      const edges = new Map<string, number>();
      const index = part.getIndex()!;
      for (let i = 0; i < index.count; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = index.getX(i + j);
          const b = index.getX(i + (j + 1) % 3);
          const edge = a < b ? `${a}-${b}` : `${b}-${a}`;
          edges.set(edge, (edges.get(edge) ?? 0) + 1);
        }
      }
      expect(new Set(edges.values())).toEqual(new Set([2]));
    }
  });
});

it("curls the left fingertips towards the palm and brings the thumb across the index", () => {
  const open = createMascotFingers("left");
  const bent = createMascotFingers("left", 0.5);
  const closed = createMascotFingers("left", 1);
  geometries.push(...open, ...bent, ...closed);
  const center = new THREE.Vector3(0, -0.077, -0.032);
  const tip = (finger: THREE.BufferGeometry) => {
    const p = finger.getAttribute("position");
    return new THREE.Vector3().fromBufferAttribute(p, p.count - 1);
  };
  expect(closed).toHaveLength(5);
  for (const [i, finger] of closed.entries()) {
    const start = open[i]!;
    for (const pose of [bent[i]!, finger]) {
      expect(pose.index!.array).toEqual(start.index!.array);
      for (const name of ["position", "normal"]) {
        expect(pose.getAttribute(name).count).toBe(start.getAttribute(name).count);
        expect(Array.from(pose.getAttribute(name).array).every(Number.isFinite)).toBe(true);
      }
      const root = new THREE.Vector3().fromBufferAttribute(pose.getAttribute("position"), 0);
      expect(root.distanceTo(new THREE.Vector3().fromBufferAttribute(start.getAttribute("position"), 0))).toBeLessThan(1e-6);
    }
    const closedTip = tip(finger);
    expect(closedTip.distanceTo(center)).toBeLessThan(tip(start).distanceTo(center) - 0.035);
    expect(closedTip.z).toBeLessThan(-0.05);
    if (i < 4) expect(closedTip.y).toBeGreaterThan(tip(bent[i]!).y);
  }
  expect(tip(closed[4]!).x).toBeGreaterThan(tip(closed[0]!).x);
  expect(tip(closed[4]!).z).toBeLessThan(tip(closed[0]!).z);
});

it("binds bent and closed positions and normals to all five free fingers", () => {
  const fingers = createTrainingFreeFingers();
  geometries.push(...fingers);
  expect(fingers).toHaveLength(5);
  for (const finger of fingers) {
    for (const attribute of ["position", "normal"] as const) {
      const targets = finger.morphAttributes[attribute]!;
      expect(targets).toHaveLength(2);
      for (const target of targets) {
        expect(target.count).toBe(finger.getAttribute(attribute).count);
        expect(Array.from(target.array).every(Number.isFinite)).toBe(true);
      }
    }
  }
});
