import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import { GAMEPLAY_CAMERA } from "./gameplay-camera";
import { CourtNet } from "./CourtNet";
import { isE2EFastRender } from "./render-mode";

type CourtProps = {
  canRotateAds: () => boolean;
  showLauncher?: boolean;
  showAudience?: boolean;
  onPointerDown: (event: ThreeEvent<PointerEvent>) => void;
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void;
};

export function Court({ canRotateAds, showLauncher, showAudience = true, onPointerDown, onPointerMove }: CourtProps) {
  const court = trainingDefaults.court;
  const width = court.singlesWidth;
  const length = court.length;
  const halfLength = length / 2;
  const halfWidth = width / 2;
  const serviceZ = court.serviceLineDistance;
  const textureSize = isE2EFastRender ? 256 : 1024;
  const clayTexture = useMemo(() => createCourtSurfaceTexture("clay", textureSize), [textureSize]);
  const runoffTexture = useMemo(() => createCourtSurfaceTexture("runoff", textureSize), [textureSize]);

  useEffect(() => () => {
    clayTexture.dispose();
    runoffTexture.dispose();
  }, [clayTexture, runoffTexture]);




  return (
    <group>
      <mesh
        position={[0, -0.04, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry
          args={[
            width + court.sideRunoff * 2 + 9,
            length + court.baselineRunoff * 2 + 9,
          ]}
        />
        <meshStandardMaterial color="#ffffff" map={runoffTexture} roughness={1} />
      </mesh>

      <mesh
        position={[0, -0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color="#ffffff" map={clayTexture} roughness={0.98} />
      </mesh>

      <CourtLine position={[0, 0.002, -halfLength]} size={[width, 0.045]} />
      <CourtLine position={[0, 0.002, halfLength]} size={[width, 0.045]} />
      <CourtLine position={[-halfWidth, 0.002, 0]} size={[0.045, length]} />
      <CourtLine position={[halfWidth, 0.002, 0]} size={[0.045, length]} />
      <CourtLine position={[0, 0.002, -serviceZ]} size={[width, 0.04]} />
      <CourtLine position={[0, 0.002, serviceZ]} size={[width, 0.04]} />
      <CourtLine
        position={[0, 0.002, 0]}
        size={[0.04, serviceZ * 2]}
      />
      <CourtLine
        position={[0, 0.002, -halfLength / 2]}
        size={[0.04, 0.75]}
      />
      <CourtLine
        position={[0, 0.002, halfLength / 2]}
        size={[0.04, 0.75]}
      />

      <CourtNet width={width + 0.6} height={court.netHeight} />

      <CourtStands canRotateAds={canRotateAds} halfWidth={halfWidth} halfLength={halfLength} showAudience={showAudience} />

      {showLauncher && <BallLauncher position={[0, 0, -halfLength + 0.7]} />}
    </group>
  );
}

export function createCourtSurfaceTexture(kind: "clay" | "runoff", size = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const simplified = size < 1024;
  const ctx = canvas.getContext("2d")!;
  let seed = kind === "clay" ? 281 : 617;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pixels = ctx.createImageData(size, size);
  const base = kind === "clay" ? [201, 94, 58] : [182, 81, 48];
  for (let row = 0; row < size; row++) {
    const sweep = 3 * Math.sin(row * 0.14) + 3 * random();
    for (let x = 0; x < size; x++) {
      const i = (row * size + x) * 4;
      const grain = (random() - 0.5) * 28 + sweep + Math.sin(x / 31 + row / 93) * 2;
      pixels.data[i] = base[0]! + grain;
      pixels.data[i + 1] = base[1]! + grain;
      pixels.data[i + 2] = base[2]! + grain * 0.8;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < (simplified ? 180 : 2200); i++) {
    const x = random() * size;
    const y = random() * size;
    ctx.strokeStyle = random() < 0.5 ? "rgba(255,207,146,.10)" : "rgba(89,32,20,.11)";
    ctx.lineWidth = 0.6 + random() * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12 + random() * 60, y + random() * 3);
    ctx.stroke();
  }
  // Curved shoe slides concentrate around both baselines.
  for (let i = 0; i < (simplified ? 48 : 430); i++) {
    const x = random() * size;
    const y = i % 3 ? (i % 2 ? 1 : 0) * size + (random() - 0.5) * 260 : random() * size;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((random() - 0.5) * 1.6);
    ctx.strokeStyle = "rgba(99,38,18,.065)";
    ctx.lineWidth = 1.6;
    const length = 7 + random() * 44;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * 1.8);
      ctx.quadraticCurveTo(length / 2, j * 1.8 + 2, length, j * 1.8 - 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = simplified ? 1 : 4;
  return texture;
}

function CourtLine({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number];
}) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={[size[0], 0.012, size[1]]} />
      <meshStandardMaterial color="#f7eee0" roughness={0.9} />
    </mesh>
  );
}

function BallLauncher({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.23, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.5, 0.42, 12]} />
        <meshStandardMaterial color="#364b42" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.72, 0.02]} rotation={[0.45, 0, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.27, 0.75, 12]} />
        <meshStandardMaterial color="#e2ded2" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.92, -0.18]}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#d8ec63" roughness={0.78} />
      </mesh>
    </group>
  );
}

type Part = [number, number, number, number, number, number, number, string];

// The fixed broadcast camera lets distant spectators use shaded cutouts.
function audienceSprite() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const light = ctx.createRadialGradient(23, 14, 2, 29, 29, 37);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.55, "#dadbd9");
  light.addColorStop(1, "#777e85");
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.arc(32, 32, 31, 0, Math.PI * 2);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function ArenaBatch({ parts, rounded = false }: { parts: Part[]; rounded?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const sprite = useMemo(() => rounded ? audienceSprite() : null, [rounded]);
  useEffect(() => () => sprite?.dispose(), [sprite]);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    parts.forEach(([x, y, z, w, h, d, yaw, tint], i) => {
      transform.position.set(x, y, z);
      transform.rotation.y = rounded ? Math.atan2(-x, GAMEPLAY_CAMERA.position[2] - z) : yaw;
      transform.scale.set(w, h, d);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, color.set(tint).multiplyScalar(rounded ? (y > 4.7 ? 0.56 : 0.96) : 1));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts, rounded]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, parts.length]} raycast={() => {}}>
      {rounded ? <planeGeometry /> : <boxGeometry />}
      {sprite ? <meshBasicMaterial map={sprite} alphaTest={0.4} /> : <meshStandardMaterial roughness={0.86} />}
    </instancedMesh>
  );
}

function buildArena(width: number, depth: number) {
  const structure: Part[] = [];
  const people: Part[] = [];
  let seed = 591;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const shirts = ["#fcebd0", "#eee6d7", "#729ba5", "#265568", "#ca684b", "#b2cbc4", "#dca350", "#5077a1", "#fdf9f0"];
  const faces = ["#935839", "#e3a275", "#f7c69c", "#874329", "#d98f61"];
  const pick = (list: string[]) => list[Math.floor(random() * list.length)]!;
  // Five visible sections of an octagonal bowl. Omit seats behind the fixed camera.
  for (let i = -2; i <= 2; i++) {
    const yaw = -i * Math.PI / 4;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const diagonal = Math.abs(i) === 1;
    const cx = Math.sign(i) * (width - (diagonal ? 1.5 : 0));
    const cz = i === 0 ? -depth : diagonal ? -depth + 1.5 : 0;
    const span = diagonal ? Math.sqrt(18) : i === 0 ? width * 2 - 6 : depth * 2 - 6;
    const place = (batch: Part[], u: number, y: number, r: number, w: number, h: number, d: number, tint: string) =>
      batch.push([cx + cos * u - sin * r, y, cz - sin * u - cos * r, w, h, d, yaw, tint]);
    const strip = (r: number, y: number, h: number, d: number, tint: string) =>
      place(structure, 0, y, r, span + 0.83 * r + 0.14, h, d, tint);
    strip(0, 0.67, 1.35, 0.22, "#124936");
    strip(0, 1.36, 0.055, 0.28, "#b1c698");
    strip(-0.06, 0.085, 0.17, 0.18, "#0b3027");
    for (let row = 0; row < 15; row++) {
      const upper = row >= 8;
      const r = 0.54 + row * 0.67 + (upper ? 0.98 : 0);
      const floor = 1.18 + row * 0.345 + (upper ? 0.77 : 0);
      strip(r, floor - 0.27, 0.54, 0.72, upper ? "#1b3735" : "#285448");
      const count = Math.floor((span + r * 0.83) / 0.53);
      for (let seat = 0; seat < count; seat++) {
        const u = (seat - (count - 1) / 2) * 0.53;
        if (!diagonal && Math.abs(Math.abs(u) % 7.42 - 3.71) < 0.56) {
          place(structure, u, floor, r, 0.54, 0.07, 0.67, "#b6ad95");
          continue;
        }
        if (random() < 0.07) continue;
        const height = 0.86 + random() * 0.23;
        const x = u + (random() - 0.5) * 0.083;
        place(people, x, floor + 0.27, r, 0.45, 0.61 * height, 0.36, pick(shirts));
        place(people, x, floor + 0.65 * height, r - 0.045, 0.27, 0.31, 0.27, pick(faces));
        place(people, x, floor + 0.75 * height, r - 0.074, 0.295, 0.16, 0.3, random() < 0.33 ? pick(shirts) : "#382723");
      }
    }
    strip(6, 4.31, 0.85, 1.36, "#103b34");
    strip(5.34, 4.71, 0.055, 0.12, "#e3d9ae");
    strip(5.34, 3.95, 0.065, 0.12, "#699181");
    strip(11, 7.35, 1.26, 0.35, "#19473c");
    strip(9, 7.95, 0.22, 4.6, "#184939");
    strip(6.7, 8.02, 0.16, 0.16, "#ebdfc4");
    for (let u = -span / 2; u <= span / 2; u += 3.6) {
      place(structure, u, 7.78, 9, 0.085, 0.2, 4.5, "#829887");
      place(structure, u, 7.37, 10.8, 0.1, 1.12, 0.1, "#20493b");
    }
  }
  return { structure, people };
}

function createBoardAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0b342c";
  ctx.fillRect(0, 0, 1024, 128);
  ctx.font = "italic 900 93px Arial";
  ctx.fillStyle = "#fff5de";
  ctx.textAlign = "center";
  ctx.fillText("TENNIS DUEL", 570, 98);
  ctx.fillStyle = "#d1e944";
  ctx.beginPath();
  ctx.arc(175, 65, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0b342c";
  ctx.lineWidth = 7;
  for (const x of [124, 226]) {
    ctx.beginPath();
    ctx.arc(x, 65, 35, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#19483b";
  ctx.fillRect(1024, 0, 1024, 128);
  ctx.fillStyle = "#e0f78c";
  ctx.fillText("ANUNCIE AQUI", 1536, 98);
  for (const x of [1092, 1932]) {
    ctx.fillStyle = "#bad644";
    ctx.beginPath();
    ctx.moveTo(x, 95);
    ctx.lineTo(x + 24, 33);
    ctx.lineTo(x + 46, 33);
    ctx.lineTo(x + 22, 95);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 0.5;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// One image source, three independent UV offsets. No canvas redraws during play.
function useArenaBoards(canRotate: () => boolean) {
  const boards = useMemo(() => {
    const atlas = createBoardAtlas();
    return [atlas, atlas.clone(), atlas.clone()].map((map, index) => {
      map.offset.x = index === 1 ? 0.5 : 0;
      return { map, due: 12 + index * 4, started: -1, from: map.offset.x };
    });
  }, []);
  const nextWindow = useRef(0);
  const nextZone = useRef(0);
  useEffect(() => () => boards.forEach(board => board.map.dispose()), [boards]);
  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    for (const board of boards) {
      if (board.started < 0) {
        if (board !== boards[nextZone.current] || now < board.due || now < nextWindow.current || !canRotate()) continue;
        nextZone.current = (nextZone.current + 1) % boards.length;
        board.started = now;
        board.from = board.map.offset.x;
        nextWindow.current = now + 4;
        if (document.documentElement.dataset.reduceMotion === "true" ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          board.started -= 0.61;
        }
      }
      const t = Math.min(1, (now - board.started) / 0.6);
      board.map.offset.x = board.from + 0.5 * t * t * (3 - 2 * t);
      if (t === 1) {
        board.map.offset.x %= 1;
        board.started = -1;
        board.due = now + 12;
      }
    }
  });
  return boards;
}

export function CourtStands({ halfWidth, halfLength, canRotateAds, showAudience = true }: {
  halfWidth: number;
  halfLength: number;
  canRotateAds: () => boolean;
  showAudience?: boolean;
}) {
  const width = halfWidth + 4.45;
  const depth = halfLength + 4.7;
  const arena = useMemo(() => buildArena(width, depth), [width, depth]);
  const boards = useArenaBoards(canRotateAds);
  return (
    <group>
      <ArenaBatch parts={arena.structure} />
      {showAudience && <ArenaBatch parts={arena.people} rounded />}
      {[-1, 1].map(side => (
        <group key={side}>
          <mesh position={[side * 4.1, 0.71, -depth + 0.12]}>
            <planeGeometry args={[5.28, 0.66]} />
            <meshBasicMaterial map={boards[1]!.map} toneMapped={false} />
          </mesh>
          {[-9, 0, 9].map(z => (
            <mesh key={z} position={[side * (width - 0.12), 0.71, z]} rotation={[0, -side * Math.PI / 2, 0]}>
              <planeGeometry args={[5.28, 0.66]} />
              <meshBasicMaterial map={boards[side < 0 ? 0 : 2]!.map} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
