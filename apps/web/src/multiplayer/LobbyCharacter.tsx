import { applyBeanPose, BeanModel, createBeanRig } from "../game/BeanModel";
import { calculateCharacterPose } from "../game/character-animation";
import { calculateGuardedPose } from "../game/racket-animation";
import { trainingDefaults } from "@tennis-duel/game-config";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Point3 = [number, number, number];

export function LobbyBean({
  color,
  position,
  rotateBack = false,
  scale = 1,
  spin = false,
}: {
  color: string;
  position: Point3;
  rotateBack?: boolean;
  scale?: number;
  spin?: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const reducedMotion = useRef(false);
  const baseYaw = rotateBack ? Math.PI : 0;
  const phase = position[0] * 2.7 + position[2] * 0.3;
  const shadow = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(36, 22, 11, 0.5)");
    gradient.addColorStop(1, "rgba(36, 22, 11, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);
  const rig = useMemo(() => createBeanRig(0.78), []);
  useEffect(() => () => shadow.dispose(), [shadow]);
  useLayoutEffect(() => {
    // Pose once. The preview rotates the whole model, including the racket.
    const idle = {
      actionPhase: "grounded" as const, elapsedSeconds: 0, movement: { x: 0, z: 0 },
      sprinting: false, jumpHeight: 0, diveProgress: 0, chargeRatio: 0,
    };
    const pose = rig.solve(calculateCharacterPose(trainingDefaults.player.animation, idle), idle,
      calculateGuardedPose(trainingDefaults.racket.animation, {}), idle.movement);
    applyBeanPose(rig, pose);
  }, [rig]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      reducedMotion.current = query.matches || window.localStorage.getItem("tennis-duel-reduce-motion") === "true";
    };
    updatePreference();
    query.addEventListener("change", updatePreference);
    return () => query.removeEventListener("change", updatePreference);
  }, []);

  useFrame((_, delta) => {
    if (!root.current) return;
    if (reducedMotion.current || document.hidden) {
      root.current.position.y = position[1];
      root.current.rotation.y = baseYaw;
      return;
    }
    elapsed.current += delta;
    root.current.position.y = position[1] + Math.sin(elapsed.current * 1.45 + phase) * 0.018;
    root.current.rotation.y = baseYaw + (spin
      ? elapsed.current * (Math.PI * 2 / 7)
      : Math.sin(elapsed.current * 0.7 + phase) * 0.018);
  });

  return (
    <group ref={root} position={position} rotation={[0, baseYaw, 0]} scale={scale}>
      <BeanModel rig={rig} variant="lobby" color={color} />
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.75, 1.16]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}
