import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { advanceCrowdPose, createCrowdFrame } from "./crowd-motion";
import { readCrowdFrame } from "./game-audio";
import { spectatorVertex, spectatorFragment } from "./spectator-shaders";

export type Spectator = {
  x: number; y: number; z: number; height: number; yaw: number;
  shirt: string; skin: string; hair: string; style: number; seed: number; neighbor: number;
};

// One shared, articulated mesh per tier. The signed part number identifies
// left and right limbs. Positions are unit spheres in each joint's space.
function spectatorGeometry(people: Spectator[], near: boolean) {
  const geometry = new THREE.InstancedBufferGeometry();
  const points: number[] = [], parts: number[] = [], indices: number[] = [];
  function part(id: number, longitude: number, latitude: number) {
    const sphere = new THREE.SphereGeometry(1, longitude, latitude);
    const offset = parts.length;
    const vertices = sphere.getAttribute("position");
    for (let i = 0; i < vertices.count; i++) {
      points.push(vertices.getX(i), vertices.getY(i), vertices.getZ(i));
      parts.push(id);
    }
    for (const index of sphere.index!.array) indices.push(index + offset);
    sphere.dispose();
  }

  part(0, near ? 16 : 8, near ? 12 : 6); // Face
  part(1, near ? 14 : 7, near ? 8 : 4); // Hair or cap
  part(2, near ? 9 : 6, near ? 7 : 4); // Shirt
  part(3, near ? 12 : 7, near ? 7 : 4); // Fringe or brim
  if (near) part(4, 6, 4); // Nose
  for (const side of [-1, 1]) {
    if (near) {
      part(side * 5, 6, 4); // Ear
      part(side * 6, 7, 4); // Knee
    }
    part(side * 7, near ? 7 : 5, 4); // Sleeve
    part(side * 8, near ? 7 : 5, 4); // Forearm
    part(side * 9, near ? 10 : 5, near ? 7 : 4); // Palm
    if (near) {
      part(side * 10, 6, 4); // Thumb
      part(side * 11, 6, 4); // Shin
      part(side * 12, 6, 4); // Sneaker
    }
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute("part", new THREE.Float32BufferAttribute(parts, 1));
  geometry.setIndex(indices);
  const attribute = (name: string, size: number, values: number[]) =>
    geometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(values), size));
  attribute("seat", 4, people.flatMap(p => [p.x, p.y, p.z, p.height]));
  attribute("profile", 4, people.flatMap(p => [p.yaw, p.style, p.seed, p.neighbor]));
  const color = new THREE.Color();
  for (const key of ["shirt", "skin", "hair"] as const) {
    attribute(key, 3, people.flatMap(p => color.set(p[key]).toArray()));
  }
  geometry.instanceCount = people.length;
  return geometry;
}

export function Audience({ people, compact = false }: { people: Spectator[]; compact?: boolean }) {
  const tiers = useMemo(() => [
    spectatorGeometry(people.filter(p => p.y < 2.8), !compact),
    spectatorGeometry(people.filter(p => p.y >= 2.8), false),
  ], [people, compact]);
  const target = useMemo(createCrowdFrame, []);
  const frame = useMemo(createCrowdFrame, []);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      seconds: { value: 0 },
      voices: { value: new THREE.Vector2() },
      reaction: { value: new THREE.Vector3() },
    },
    vertexShader: spectatorVertex,
    fragmentShader: spectatorFragment,
  }), []);

  useFrame((_, delta) => {
    readCrowdFrame(target, document.hidden || reduced.matches || document.documentElement.dataset.reduceMotion === "true");
    advanceCrowdPose(frame, target, delta);
    const { seconds, voices, reaction } = material.uniforms;
    seconds!.value = frame.time;
    voices!.value.set(frame.left, frame.right);
    reaction!.value.set(frame.applause, frame.surprise, frame.strength);
  });
  useEffect(() => () => tiers.forEach(geometry => geometry.dispose()), [tiers]);
  useEffect(() => () => material.dispose(), [material]);

  return tiers.map((geometry, i) => (
    <mesh key={i} name="arena-spectators" geometry={geometry} material={material}
      frustumCulled={false} raycast={() => {}} />
  ));
}
