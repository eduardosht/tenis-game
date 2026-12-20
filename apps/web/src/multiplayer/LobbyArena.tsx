import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { applyGameplayCamera, GAMEPLAY_CAMERA } from "../game/gameplay-camera";
import { Court } from "../game/Court";
import { isE2EFastRender } from "../game/render-mode";
import { LobbyBean } from "./LobbyCharacter";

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
