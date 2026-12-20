import { useEffect, useMemo } from "react";
import * as THREE from "three";

type TennisShoeProps = {
  geometry: THREE.BufferGeometry;
  soleGeometry: THREE.BufferGeometry;
  side: "left" | "right";
  shoeName: string;
  position?: [number, number, number];
};

function courtLeather() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fffaf5";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#ded7cc";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(65, 30);
  ctx.quadraticCurveTo(48, 52, 75, 100);
  ctx.stroke();
  ctx.fillStyle = "#188043";
  ctx.fillRect(212, 0, 44, 64);
  for (const x of [88, 123]) {
    ctx.beginPath();
    ctx.moveTo(x, 110);
    ctx.bezierCurveTo(x, 84, x + 8, 67, x + 23, 46);
    ctx.lineTo(x + 45, 43);
    ctx.bezierCurveTo(x + 30, 68, x + 21, 83, x + 21, 110);
    ctx.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function createLace() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.095, -0.04, 0), new THREE.Vector3(-0.06, -0.009, 0),
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.06, -0.009, 0),
    new THREE.Vector3(0.095, -0.04, 0),
  ]);
  return new THREE.TubeGeometry(curve, 14, 0.011, 8);
}

export function TennisShoe({ geometry, soleGeometry, side, shoeName, position = [0, -0.09, -0.07] }: TennisShoeProps) {
  const outward = side === "left" ? -1 : 1;
  const leather = useMemo(courtLeather, []);
  const lace = useMemo(createLace, []);
  useEffect(() => () => {
    leather.dispose();
    lace.dispose();
  }, [leather, lace]);

  return (
    <group position={position} rotation={[0, -outward * 0.23, 0]}>
      <mesh name={shoeName} geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial map={leather} roughness={0.58} />
      </mesh>
      <mesh name={`${shoeName}-sole`} geometry={soleGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#fdf6ec" roughness={0.88} />
      </mesh>
      <mesh geometry={soleGeometry} scale={[0.97, 0.39, 0.98]} position={[0, -0.067, 0]}>
        <meshStandardMaterial color="#24743b" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.14, 0.072]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.116, 0.039, 12, 32]} />
        <meshStandardMaterial color="#f6eee6" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.111, -0.077]} rotation={[-0.42, 0, 0]} scale={[0.092, 0.039, 0.127]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#e7dfd6" roughness={0.78} />
      </mesh>
      {[0, 1, 2].map(i => (
        <mesh key={i} geometry={lace} position={[0, 0.109 + i * 0.017, -0.159 + i * 0.038]}>
          <meshStandardMaterial color="#fffaf1" roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}
