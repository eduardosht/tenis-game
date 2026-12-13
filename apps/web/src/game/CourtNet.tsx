import { useEffect, useMemo } from "react";
import * as THREE from "three";

type CourtNetProps = {
  width: number;
  height: number;
};

/** Shared, readable court net for training, lobby, and online match scenes. */
export function CourtNet({ width, height }: CourtNetProps) {
  const geometry = useMemo(() => createNetGrid(width, height), [width, height]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#183a30" transparent opacity={0.11} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#263c32" transparent opacity={0.76} depthWrite={false} />
      </lineSegments>
      <mesh position={[0, height, 0]} castShadow>
        <boxGeometry args={[width + 0.16, 0.055, 0.08]} />
        <meshStandardMaterial color="#f4eee0" roughness={0.82} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * width / 2, height / 2, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, height + 0.1, 10]} />
          <meshStandardMaterial color="#d8d6ca" roughness={0.74} metalness={0.12} />
        </mesh>
      ))}
    </group>
  );
}

function createNetGrid(width: number, height: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const halfWidth = width / 2;
  const depth = 0.018;
  const verticalSpacing = 0.16;
  const horizontalSpacing = 0.13;

  for (let x = -halfWidth; x <= halfWidth + 0.001; x += verticalSpacing) {
    positions.push(x, 0, depth, x, height, depth);
  }
  for (let y = horizontalSpacing; y < height; y += horizontalSpacing) {
    positions.push(-halfWidth, y, depth, halfWidth, y, depth);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();
  return geometry;
}
