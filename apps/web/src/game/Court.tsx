import type { ThreeEvent } from "@react-three/fiber";
import { trainingDefaults } from "@tennis-duel/game-config";

type CourtProps = {
  onPointerDown: (event: ThreeEvent<PointerEvent>) => void;
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void;
};

export function Court({ onPointerDown, onPointerMove }: CourtProps) {
  const court = trainingDefaults.court;
  const width = court.singlesWidth;
  const length = court.length;
  const halfLength = length / 2;
  const halfWidth = width / 2;
  const serviceZ = court.serviceLineDistance;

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
        <meshStandardMaterial color="#708653" roughness={1} />
      </mesh>

      <mesh
        position={[0, -0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color="#b66d50" roughness={0.96} />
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

      <mesh position={[0, court.netHeight / 2, 0]} castShadow>
        <boxGeometry args={[width + 0.6, court.netHeight, 0.055]} />
        <meshStandardMaterial color="#223c31" roughness={0.9} />
      </mesh>
      <mesh position={[0, court.netHeight, 0]}>
        <boxGeometry args={[width + 0.7, 0.055, 0.09]} />
        <meshStandardMaterial color="#f4eee0" roughness={0.8} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (halfWidth + 0.25), court.netHeight / 2, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.055, 0.07, court.netHeight + 0.1, 10]} />
          <meshStandardMaterial color="#e4ded0" roughness={0.75} />
        </mesh>
      ))}

      <Stands halfWidth={halfWidth} halfLength={halfLength} />
      <BallLauncher position={[0, 0, -halfLength + 0.7]} />
    </group>
  );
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

function Stands({ halfWidth, halfLength }: { halfWidth: number; halfLength: number }) {
  const seatColors = ["#3f7395", "#d7a950", "#d4775a", "#d8d2bf"];
  return (
    <group>
      {Array.from({ length: 10 }, (_, row) => {
        const z = -halfLength - 3 - row * 0.48;
        return (
          <mesh key={`far-${row}`} position={[0, 0.28 + row * 0.2, z]} castShadow>
            <boxGeometry args={[halfWidth * 2 + 11, 0.36, 0.42]} />
            <meshStandardMaterial color="#6f5744" roughness={0.92} />
          </mesh>
        );
      })}
      {Array.from({ length: 9 }, (_, row) => {
        const z = -halfLength - 3 + row * 0.7;
        return Array.from({ length: 19 }, (_, seat) => (
          <mesh
            key={`seat-${row}-${seat}`}
            position={[-halfWidth - 4.8 + seat * 0.54, 0.52 + row * 0.06, z]}
            castShadow
          >
            <boxGeometry args={[0.25, 0.34, 0.22]} />
            <meshStandardMaterial color={seatColors[(seat + row) % seatColors.length]} roughness={0.82} />
          </mesh>
        ));
      })}
      <mesh position={[-halfWidth - 4.7, 1.7, -1]} castShadow>
        <boxGeometry args={[0.22, 3.2, halfLength * 2 + 3]} />
        <meshStandardMaterial color="#60734d" roughness={0.9} />
      </mesh>
      <mesh position={[halfWidth + 4.7, 1.7, -1]} castShadow>
        <boxGeometry args={[0.22, 3.2, halfLength * 2 + 3]} />
        <meshStandardMaterial color="#60734d" roughness={0.9} />
      </mesh>
    </group>
  );
}
