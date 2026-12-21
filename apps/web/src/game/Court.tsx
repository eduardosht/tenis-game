import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import { Audience, type Spectator } from "./Audience";
import { CourtNet } from "./CourtNet";
import { isE2EFastRender } from "./render-mode";

type CourtProps = {
  canRotateAds: () => boolean;
  showLauncher?: boolean;
  showBoardTitle?: boolean;
  showAudience?: boolean;
  onPointerDown: (event: ThreeEvent<PointerEvent>) => void;
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void;
};

export function Court({ canRotateAds, showLauncher, showBoardTitle = true, showAudience = true, onPointerDown, onPointerMove }: CourtProps) {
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

      <CourtStands showBoardTitle={showBoardTitle} canRotateAds={canRotateAds} halfWidth={halfWidth} halfLength={halfLength} showAudience={showAudience} />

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
  const base = kind === "clay" ? [211, 101, 60] : [192, 86, 52];
  const wear = new Float32Array(size);
  for (let x = 0; x < size; x++) {
    wear[x] = Math.exp(-(((x / size - 0.5) * 3.7) ** 2));
  }
  for (let row = 0; row < size; row++) {
    const v = row / size;
    const baseline = Math.min(v, 1 - v);
    const worn = kind === "clay" ? 19 * Math.exp(-(((baseline - 0.072) * 16) ** 2)) : 0;
    const sweep = 1.8 * Math.sin(v * 126) + 3 * random() + 2.4 * Math.sin(v * 39);
    for (let x = 0; x < size; x++) {
      const i = (row * size + x) * 4;
      const u = x / size;
      const edge = Math.min(baseline, u, 1 - u);
      const shade = kind === "runoff" ? 38 * Math.max(0, 1 - edge * 10) : 0;
      const clay = 3.5 * Math.sin(33 * u + 7 * v) + 1.8 * Math.sin(68 * u - 53 * v);
      const grain = (random() - 0.5) * 33 + sweep + clay - shade + worn * wear[x]!;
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
  if (!simplified && kind === "clay") {
    // Drag-mat passes and short herringbone sole prints near the service positions.
    for (let i = 0; i < 42; i++) {
      ctx.save();
      ctx.translate(random() * size, random() * size);
      ctx.rotate((random() - 0.5) * 0.13);
      ctx.strokeStyle = "rgba(255,193,125,.08)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let j = 0; j < 9; j++) {
        ctx.moveTo(-130, j * 2);
        ctx.quadraticCurveTo(0, j * 2 - 9, 240, j * 2 + 7);
      }
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 68; i++) {
      ctx.save();
      ctx.translate((0.12 + random() * 0.76) * size, (i % 2 ? size : 0) + (random() - 0.5) * 320);
      ctx.rotate(random() * Math.PI);
      ctx.strokeStyle = "rgba(107,39,18,.14)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        ctx.moveTo(-4, j * 2);
        ctx.lineTo(0, j * 2 + 1.7);
        ctx.lineTo(4, j * 2);
      }
      ctx.stroke();
      ctx.restore();
    }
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

function ArenaBatch({ parts }: { parts: Part[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    parts.forEach(([x, y, z, w, h, d, yaw, tint], i) => {
      transform.position.set(x, y, z);
      transform.rotation.y = yaw;
      transform.scale.set(w, h, d);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, color.set(tint));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, parts.length]} raycast={() => {}}>
      <boxGeometry />
      <meshStandardMaterial roughness={0.86} />
    </instancedMesh>
  );
}

function buildArena(width: number, depth: number) {
  const structure: Part[] = [];
  const people: Spectator[] = [];
  let seed = 591;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const hair = ["#3f251d", "#492f24", "#201b1b", "#201717", "#a1512a", "#d89b52", "#63412a", "#aaa49b"];
  const shirts = ["#fcebd0", "#eee6d7", "#729ba5", "#265568", "#ca684b", "#b2cbc4", "#dca350", "#5077a1", "#fdf9f0"];
  const faces = ["#935839", "#e3a275", "#f7c69c", "#784129", "#d98f61"];
  const spacing = 0.665;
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
    strip(0, 0.67, 1.35, 0.22, "#195940");
    strip(-0.06, 1.275, 0.055, 0.15, "#0a382e");
    for (let u = -span / 2 + 0.13; u < span / 2; u += 1.6) {
      place(structure, u, 0.72, -0.111, 0.02, 1.08, 0.009, "#144934");
    }
    strip(0, 1.36, 0.055, 0.28, "#b1c698");
    strip(-0.06, 0.085, 0.17, 0.18, "#0b3027");
    for (let row = 0; row < 15; row++) {
      if (row === 7) continue; // Cross aisle under the upper balcony.
      const upper = row >= 8;
      const r = 0.54 + row * 0.67 + (upper ? 0.98 : 0);
      const floor = 1.18 + row * 0.345 + (upper ? 0.77 : 0);
      strip(r, floor - 0.27, 0.54, 0.72, upper ? "#1b3735" : "#285448");
      const count = Math.floor((span + r * 0.83) / spacing);
      strip(r - 0.358, floor - 0.04, 0.054, 0.042, upper ? "#2a504d" : "#457665");
      for (let seat = 0; seat < count; seat++) {
        const u = (seat - (count - 1) / 2) * spacing;
        const aisle = Math.abs(Math.abs(u) % (spacing * 12) - spacing * 6);
        if (!diagonal && aisle < spacing * 0.91) {
          place(structure, u, floor, r, spacing, 0.075, 0.67, "#b4a78d");
          place(structure, u, floor - 0.132, r - 0.47, spacing, 0.09, 0.26, "#c5b99e");
          continue;
        }
        if (!diagonal && aisle <= spacing * 1.6 && row % 2 === 0) {
          const edge = u + Math.sign(u) * (Math.abs(u) % (spacing * 12) < spacing * 6 ? 0.32 : -0.32);
          place(structure, edge, floor + 0.308, r, 0.042, 0.652, 0.042, "#8ba69c");
          place(structure, edge, floor + 0.625, r, 0.059, 0.055, 0.62, "#e1dfbd");
        }
        place(structure, u, floor + 0.311, r + 0.164, 0.5, 0.428, 0.096,
          upper ? "#124c44" : "#217461");
        place(structure, u, floor + 0.105, r - 0.011, 0.49, 0.125, 0.375,
          upper ? "#0d403d" : "#155447");
        if (random() < 0.085) continue;
        const lateral = u + (random() - 0.5) * 0.058;
        const x = cx + cos * lateral - sin * r;
        const z = cz - sin * lateral - cos * r;
        const yawToCourt = Math.atan2(-x, -z);
        people.push({
          x, y: floor, z, height: 0.90 + random() * 0.18,
          yaw: yawToCourt * 0.53 + yaw * 0.23 + (random() - 0.5) * 0.37,
          skin: pick(faces), shirt: pick(shirts), hair: pick(hair),
          style: Math.floor(random() * 4), seed: random(), neighbor: seat % 2 ? -1 : 1,
        });
      }
    }
    strip(6, 4.31, 0.85, 1.36, "#103b34");
    strip(6.43, 4.91, 0.43, 0.145, "#23554a");
    strip(6.43, 5.13, 0.038, 0.175, "#98b5a5");
    for (let u = -span / 2 - 1; u <= span / 2 + 1; u += 1.6) {
      place(structure, u, 4.31, 5.3, 0.046, 0.72, 0.05, "#23554a");
    }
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

function createBoardAtlas(showTitle: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0b342c";
  ctx.fillRect(0, 0, 1024, 128);
  ctx.font = "italic 900 93px Arial";
  ctx.fillStyle = "#fff5de";
  ctx.textAlign = "center";
  if (showTitle) ctx.fillText("TENNIS DUEL", 570, 98);
  else {
    ctx.fillStyle = "#629468";
    for (const x of [96, 585]) ctx.fillRect(x, 62, 343, 5);
  }
  const ballX = showTitle ? 175 : 512;
  ctx.fillStyle = "#d1e944";
  ctx.beginPath();
  ctx.arc(ballX, 65, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0b342c";
  ctx.lineWidth = 7;
  for (const x of [ballX - 51, ballX + 51]) {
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
function useArenaBoards(canRotate: () => boolean, showTitle: boolean) {
  const boards = useMemo(() => {
    const atlas = createBoardAtlas(showTitle);
    return [atlas, atlas.clone(), atlas.clone()].map((map, index) => {
      map.offset.x = index === 1 ? 0.5 : 0;
      return { map, due: 12 + index * 4, started: -1, from: map.offset.x };
    });
  }, [showTitle]);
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

export function CourtStands({ halfWidth, halfLength, canRotateAds, showBoardTitle = true, showAudience = true, seatVisible, compact }: {
  halfWidth: number;
  halfLength: number;
  showBoardTitle?: boolean;
  canRotateAds: () => boolean;
  showAudience?: boolean;
  seatVisible?: (person: Spectator) => boolean;
  compact?: boolean;
}) {
  const width = halfWidth + 4.45;
  const depth = halfLength + 4.7;
  const arena = useMemo(() => buildArena(width, depth), [width, depth]);
  const people = useMemo(() => seatVisible ? arena.people.filter(seatVisible) : arena.people, [arena, seatVisible]);
  const boards = useArenaBoards(canRotateAds, showBoardTitle);
  return (
    <group>
      <ArenaBatch parts={arena.structure} />
      {showAudience && <Audience people={people} compact={compact} />}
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
