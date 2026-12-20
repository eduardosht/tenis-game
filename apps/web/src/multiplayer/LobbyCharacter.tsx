import { BeanFace, BeanHand, Wristband } from "../game/BeanDetails";
import { HeldRacket } from "../game/Racket";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createBeanBodyGeometry,
  createBeanHeadbandGeometry,
  createBeanShoeGeometry,
  createBeanShoeSoleGeometry,
  createTerryclothTexture,
} from "../game/mascot-model";
import { TennisShoe } from "../game/TennisShoe";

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
  const body = useMemo(createBeanBodyGeometry, []);
  const headband = useMemo(createBeanHeadbandGeometry, []);
  const headbandTexture = useMemo(createTerryclothTexture, []);
  const shoe = useMemo(createBeanShoeGeometry, []);
  const shoeSole = useMemo(createBeanShoeSoleGeometry, []);

  useEffect(() => () => {
    shadow.dispose();
    body.dispose();
    headband.dispose();
    headbandTexture.dispose();
    shoe.dispose();
    shoeSole.dispose();
  }, [shadow, body, headbandTexture, shoe, shoeSole]);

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
      <group position={[0, 0.88, 0]}>
        <mesh geometry={body} castShadow receiveShadow>
          <meshStandardMaterial color={color} vertexColors roughness={0.41} />
        </mesh>
        <mesh geometry={headband} position={[0, 0.68, 0]} castShadow>
          <meshStandardMaterial map={headbandTexture} bumpMap={headbandTexture} bumpScale={0.003} roughness={0.96} side={THREE.DoubleSide} />
        </mesh>
        <BeanFace color={color} />
      </group>
      <LobbyArm color={color} texture={headbandTexture} start={[-0.43, 0.91, 0.02]} elbow={[-0.62, 0.76, -0.04]} wrist={[-0.68, 0.55, -0.15]} />
      <LobbyArm color={color} texture={headbandTexture} start={[0.43, 0.91, 0.02]} elbow={[0.68, 0.74, -0.05]} wrist={[0.71, 0.82, -0.31]} holdingRacket />
      {[-0.25, 0.25].map((x) => (
        <group key={x} position={[x, 0.22, x * 0.19]}>
          <mesh position={[-x * 0.08, 0.074, 0]} rotation={[0, 0, x * 0.75]} castShadow>
            <capsuleGeometry args={[0.114, 0.135, 8, 24]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
          <TennisShoe
            geometry={shoe}
            soleGeometry={shoeSole}
            side={x < 0 ? "left" : "right"}
            shoeName="lobby-mascot-tennis-shoe"
            position={[0, -0.12, -0.06]}
          />
        </group>
      ))}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.75, 1.16]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function LobbyArm({
  color,
  texture,
  start,
  elbow,
  wrist,
  holdingRacket = false,
}: {
  color: string;
  texture: THREE.Texture;
  start: Point3;
  elbow: Point3;
  wrist: Point3;
  holdingRacket?: boolean;
}) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(
    [start, elbow, wrist].map(point => new THREE.Vector3(...point)),
  ), [start, elbow, wrist]);
  // End the open tube inside the cuff. A rounded wrist joins it to the palm.
  const forearm = useMemo(() => new THREE.CatmullRomCurve3(
    curve.getSpacedPoints(24).slice(0, 22),
  ), [curve]);
  const cuffPosition = curve.getPointAt(0.86);
  const rotation = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0), curve.getTangentAt(0.86),
  );

  return (
    <group>
      <mesh castShadow>
        <tubeGeometry args={[forearm, 24, 0.104, 20, false]} />
        <meshStandardMaterial color={color} roughness={0.46} />
      </mesh>
      {holdingRacket && (
        <mesh position={wrist} castShadow>
          <sphereGeometry args={[0.089, 20, 14]} />
          <meshStandardMaterial color={color} roughness={0.46} />
        </mesh>
      )}
      <Wristband position={cuffPosition} quaternion={rotation} texture={texture} />
      <group position={wrist} rotation={holdingRacket ? [-0.15, -0.26, -0.36] : [0.19, -0.68, -0.21]}>
        {holdingRacket ? <HeldRacket color={color} scale={0.78} /> : <BeanHand side="left" color={color} />}
      </group>
    </group>
  );
}
