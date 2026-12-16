import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { applyGameplayCamera, GAMEPLAY_CAMERA } from "../game/gameplay-camera";
import { Court } from "../game/Court";
import {
  createBeanBodyGeometry,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createBeanHeadbandGeometry,
  createBeanShoeGeometry,
  createBeanShoeSoleGeometry,
  createTerryclothTexture,
} from "../game/mascot-model";
import { TennisShoe } from "../game/TennisShoe";
import { isE2EFastRender } from "../game/render-mode";

const ignorePointer = () => {};

export function LobbyArena({ home = false }: { home?: boolean }) {
  return (
    <Canvas
      camera={{ position: GAMEPLAY_CAMERA.position, fov: GAMEPLAY_CAMERA.fov, near: 0.1, far: 120 }}
      dpr={isE2EFastRender ? 0.5 : [1, 1.35]}
      gl={{ antialias: !isE2EFastRender, powerPreference: isE2EFastRender ? "low-power" : "high-performance" }}
      shadows={!isE2EFastRender}
    >
      <ArenaCameraRig />
      <color attach="background" args={["#77cbd8"]} />
      <hemisphereLight args={["#e9fbff", "#36533c", 2.1]} />
      <directionalLight castShadow={!isE2EFastRender} position={[-8, 15, 8]} intensity={2.1} shadow-mapSize={[1024, 1024]} />
      <Court canRotateAds={() => true} showAudience={!isE2EFastRender} onPointerDown={ignorePointer} onPointerMove={ignorePointer} />
      {home ? (
        <>
          <LobbyBean color="#0866df" position={[2.15, 0, 2.8]} rotateBack scale={1.8} />
          <HomeBall />
        </>
      ) : (
        <>
          <LobbyBean color="#0866df" position={[-1.65, 0, 3.25]} />
          <LobbyBean color="#ff644f" position={[1.55, 0, -3.15]} rotateBack />
        </>
      )}
    </Canvas>
  );
}

function ArenaCameraRig() {
  const { camera } = useThree();
  useLayoutEffect(() => applyGameplayCamera(camera, 1), [camera]);
  return null;
}

function HomeBall() {
  const ball = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const reducedMotion = useRef(false);
  const seam = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, 0.52, 0.68, 0.25, Math.PI * 1.7, false, 0.2);
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve.getPoints(48).map((point) => new THREE.Vector3(point.x, point.y, 0))), 64, 0.022, 8, false);
  }, []);
  useEffect(() => () => seam.dispose(), [seam]);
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
    if (!ball.current) return;
    if (reducedMotion.current) return;
    elapsed.current += delta;
    ball.current.rotation.y += delta * 0.32;
    ball.current.position.y = 2.7 + Math.sin(elapsed.current * 1.5) * 0.07;
  });
  return (
    <group ref={ball} position={[4.25, 2.7, 2.5]} rotation={[0.35, 0.2, -0.55]}>
      <mesh castShadow>
        <sphereGeometry args={[0.72, 40, 32]} />
        <meshStandardMaterial color="#c9f21c" roughness={0.72} />
      </mesh>
      <mesh geometry={seam} position={[0, 0, 0.73]}>
        <meshBasicMaterial color="#fffbe7" />
      </mesh>
    </group>
  );
}

function LobbyBean({
  color,
  position,
  rotateBack = false,
  scale = 1,
}: {
  color: string;
  position: [number, number, number];
  rotateBack?: boolean;
  scale?: number;
}) {
  const root = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const reducedMotion = useRef(false);
  const baseYaw = rotateBack ? Math.PI : 0;
  const phase = position[0] * 2.7 + position[2] * 0.3;
  const body = useMemo(createBeanBodyGeometry, []);
  const headband = useMemo(createBeanHeadbandGeometry, []);
  const headbandTexture = useMemo(createTerryclothTexture, []);
  const face = useMemo(createBeanFaceGeometry, []);
  const faceRim = useMemo(createBeanFaceRimGeometry, []);
  const eye = useMemo(createBeanEyeGeometry, []);
  const shoe = useMemo(createBeanShoeGeometry, []);
  const shoeSole = useMemo(createBeanShoeSoleGeometry, []);
  useEffect(() => () => {
    body.dispose();
    headband.dispose();
    headbandTexture.dispose();
    face.dispose();
    faceRim.dispose();
    eye.dispose();
    shoe.dispose();
    shoeSole.dispose();
  }, [body, headband, headbandTexture, face, faceRim, eye, shoe, shoeSole]);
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
    if (reducedMotion.current) {
      root.current.position.y = position[1];
      root.current.rotation.y = baseYaw;
      return;
    }
    elapsed.current += delta;
    root.current.position.y = position[1] + Math.sin(elapsed.current * 1.45 + phase) * 0.018;
    root.current.rotation.y = baseYaw + Math.sin(elapsed.current * 0.7 + phase) * 0.018;
  });

  return (
    <group ref={root} position={position} rotation={[0, baseYaw, 0]} scale={scale}>
      <group position={[0, 0.88, 0]}>
        <mesh geometry={body} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
        <mesh geometry={headband} position={[0, 0.68, 0]} castShadow>
          <meshStandardMaterial color="#fffaf0" map={headbandTexture} roughness={0.96} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={faceRim} position={[-0.045, 0.39, -0.455]}>
          <meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.68)} roughness={0.8} />
        </mesh>
        <mesh geometry={face} position={[-0.045, 0.39, -0.495]}>
          <meshStandardMaterial color="#fffaf0" roughness={0.58} />
        </mesh>
        {[-0.15, -0.015].map((x) => (
          <mesh key={x} geometry={eye} position={[x, 0.4, -0.543]}>
            <meshStandardMaterial color="#18211f" roughness={0.36} />
          </mesh>
        ))}
      </group>
      <LobbyArm color={color} start={[-0.47, 0.82, 0.02]} elbow={[-0.57, 0.62, -0.04]} wrist={[-0.55, 0.44, -0.08]} />
      <LobbyArm color={color} start={[0.47, 0.82, 0.02]} elbow={[0.61, 0.67, -0.05]} wrist={[0.47, 0.47, -0.02]} holdingRacket />
      {[-0.22, 0.22].map((x) => {
        return (
          <group key={x} position={[x, 0.22, 0.02]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.1, 0.2, 4, 8]} />
              <meshStandardMaterial color="#fff9ed" roughness={0.85} />
            </mesh>
            <TennisShoe
              geometry={shoe}
              soleGeometry={shoeSole}
              side={x < 0 ? "left" : "right"}
              shoeName="lobby-mascot-tennis-shoe"
              position={[0, -0.12, -0.06]}
            />
          </group>
        );
      })}
      <group position={[0.58, 0.76, -0.02]} rotation={[0.1, 0, -0.36]}>
        <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.34, 0.035, 8, 24]} />
          <meshStandardMaterial color="#173d32" roughness={0.64} />
        </mesh>
        <mesh position={[0, -0.13, 0]} rotation={[0, 0, -0.08]}>
          <cylinderGeometry args={[0.035, 0.045, 0.36, 10]} />
          <meshStandardMaterial color="#f3e5c8" roughness={0.75} />
        </mesh>
      </group>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.57, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} depthWrite={false} />
      </mesh>
    </group>
  );
}

function LobbyArm({
  color,
  start,
  elbow,
  wrist,
  holdingRacket = false,
}: {
  color: string;
  start: [number, number, number];
  elbow: [number, number, number];
  wrist: [number, number, number];
  holdingRacket?: boolean;
}) {
  const upper = useMemo(() => getArmSegment(start, elbow, 0.105), [start, elbow]);
  const forearm = useMemo(() => getArmSegment(elbow, wrist, 0.08), [elbow, wrist]);
  const cuffPosition = useMemo(() => new THREE.Vector3(...wrist).lerp(new THREE.Vector3(...elbow), 0.18), [elbow, wrist]);
  const cuffDirection = useMemo(() => new THREE.Vector3(...wrist).sub(new THREE.Vector3(...elbow)).normalize(), [elbow, wrist]);
  const cuffRotation = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), cuffDirection), [cuffDirection]);

  return (
    <group>
      <mesh position={upper.midpoint} quaternion={upper.rotation} castShadow>
        <capsuleGeometry args={[0.105, upper.length, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={elbow} castShadow>
        <sphereGeometry args={[0.076, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={forearm.midpoint} quaternion={forearm.rotation} castShadow>
        <capsuleGeometry args={[0.08, forearm.length, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={cuffPosition} quaternion={cuffRotation} castShadow>
        <cylinderGeometry args={[0.094, 0.094, 0.075, 20, 1, true]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      {holdingRacket && (
        <group position={wrist}>
          <mesh position={[0, 0, 0.045]} castShadow>
            <sphereGeometry args={[0.1, 16, 12]} />
            <meshStandardMaterial color={color} roughness={0.72} />
          </mesh>
          {[-0.045, -0.015, 0.015, 0.045].map((x, index) => (
            <mesh key={`lobby-grip-finger-${index}`} position={[x, -0.022, 0.085]} rotation={[0, 0, index < 2 ? 0.12 : -0.12]} castShadow>
              <capsuleGeometry args={[0.022, 0.055, 4, 8]} />
            <meshStandardMaterial color={color} roughness={0.72} />
            </mesh>
          ))}
          <mesh position={[0.065, 0.012, 0.08]} rotation={[0, 0, -0.72]} castShadow>
            <capsuleGeometry args={[0.022, 0.062, 4, 8]} />
            <meshStandardMaterial color={color} roughness={0.72} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function getArmSegment(start: [number, number, number], end: [number, number, number], radius: number) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const direction = to.clone().sub(from);
  const length = Math.max(0.01, direction.length() - radius * 2);
  return {
    midpoint: from.add(to).multiplyScalar(0.5),
    rotation: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()),
    length,
  };
}
