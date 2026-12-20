import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  getRacketModelOriginForGrip,
  createRacketAccentGeometry,
  createRacketButtCapGeometry,
  createRacketFrameGeometry,
  createRacketGripWrapGeometry,
  createRacketHandleGeometry,
  createRacketStringGeometry,
  createRacketThroatGeometry,
} from "./racket-model";

import { BeanHand } from "./BeanDetails";
import { GRIP_WRIST } from "./mascot-model";

/** A wrist-relative racket for poses that are driven by the arm. */
export function HeldRacket({ color, scale }: { color: string; scale: number }) {
  const origin = getRacketModelOriginForGrip(scale);
  return (
    <group position={[-GRIP_WRIST.x, -GRIP_WRIST.y, -GRIP_WRIST.z]}>
      <BeanHand side="right" color={color} />
      <group position={[origin.x, origin.y, origin.z]}>
        <Racket scale={scale} />
      </group>
    </group>
  );
}

export function Racket({ scale, smash = false }: { scale: number; smash?: boolean }) {
  const frameGeometry = useMemo(createRacketFrameGeometry, []);
  const accentGeometry = useMemo(createRacketAccentGeometry, []);
  const stringGeometry = useMemo(createRacketStringGeometry, []);
  const leftThroatGeometry = useMemo(() => createRacketThroatGeometry(-1), []);
  const rightThroatGeometry = useMemo(() => createRacketThroatGeometry(1), []);
  const handleGeometry = useMemo(createRacketHandleGeometry, []);
  const gripWrapGeometry = useMemo(createRacketGripWrapGeometry, []);
  const buttCapGeometry = useMemo(createRacketButtCapGeometry, []);

  useEffect(() => () => {
    frameGeometry.dispose();
    accentGeometry.dispose();
    stringGeometry.dispose();
    leftThroatGeometry.dispose();
    rightThroatGeometry.dispose();
    handleGeometry.dispose();
    gripWrapGeometry.dispose();
    buttCapGeometry.dispose();
  }, [
    frameGeometry,
    accentGeometry,
    stringGeometry,
    leftThroatGeometry,
    rightThroatGeometry,
    handleGeometry,
    gripWrapGeometry,
    buttCapGeometry,
  ]);

  return (
    <group scale={scale}>
      <mesh geometry={frameGeometry} castShadow receiveShadow>
        <meshStandardMaterial color={smash ? "#ff304d" : "#156039"}
          emissive={smash ? "#ff203e" : "#000000"} emissiveIntensity={smash ? 0.28 : 0}
          roughness={0.34} metalness={0.12} />
      </mesh>
      <mesh geometry={accentGeometry} position={[0, 0, 0.06]} castShadow>
        <meshStandardMaterial color="#cafa12" roughness={0.38} metalness={0.12} />
      </mesh>
      <mesh name="mascot-racket-strings" geometry={stringGeometry} position={[0, 0, -0.035]} frustumCulled={false}>
        <meshBasicMaterial color="#fff4d7" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh geometry={leftThroatGeometry} castShadow>
        <meshStandardMaterial color="#156039" roughness={0.32} metalness={0.25} />
      </mesh>
      <mesh geometry={rightThroatGeometry} castShadow>
        <meshStandardMaterial color="#156039" roughness={0.32} metalness={0.25} />
      </mesh>
      <mesh geometry={handleGeometry} position={[0, -0.8, 0.02]} castShadow>
        <meshStandardMaterial color="#333b35" roughness={0.62} />
      </mesh>
      <mesh geometry={gripWrapGeometry} position={[0, 0, 0.02]} castShadow>
        <meshStandardMaterial color="#627066" roughness={0.94} />
      </mesh>
      <mesh geometry={buttCapGeometry} position={[0, -1.08, 0.02]} castShadow>
        <meshStandardMaterial color="#293a32" roughness={0.52} />
      </mesh>
    </group>
  );
}
