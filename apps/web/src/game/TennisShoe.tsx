import * as THREE from "three";

type TennisShoeProps = {
  geometry: THREE.BufferGeometry;
  soleGeometry: THREE.BufferGeometry;
  side: "left" | "right";
  shoeName: string;
  position?: [number, number, number];
};

/** Reusable low-top court shoe with a shaped upper, rubber sole, toe guard and side stripes. */
export function TennisShoe({ geometry, soleGeometry, side, shoeName, position = [0, -0.09, -0.07] }: TennisShoeProps) {
  const outward = side === "left" ? -1 : 1;
  return (
    <group position={position} scale={[0.94, 1.02, 0.96]} rotation={[0, -outward * 0.12, 0]}>
      <mesh name={shoeName} geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color="#fffaf0" roughness={0.58} />
      </mesh>
      <mesh name={`${shoeName}-sole`} geometry={soleGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#d2d0c7" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.013, 0.232]} castShadow>
        <boxGeometry args={[0.18, 0.077, 0.026]} />
        <meshStandardMaterial color="#197154" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.073, -0.18]} castShadow>
        <boxGeometry args={[0.235, 0.012, 0.07]} />
        <meshStandardMaterial color="#f7f3e9" roughness={0.66} />
      </mesh>
      <mesh position={[0, 0.073, -0.015]} castShadow>
        <boxGeometry args={[0.085, 0.012, 0.125]} />
        <meshStandardMaterial color="#eee9dc" roughness={0.78} />
      </mesh>
      {[0.035, 0.005, -0.025, -0.055].map((z, index) => (
        <mesh key={`lace-${index}`} position={[0, 0.103, z]} rotation={[0, 0, index % 2 ? -0.12 : 0.12]} castShadow>
          <boxGeometry args={[0.072, 0.008, 0.01]} />
          <meshStandardMaterial color="#b9b7ae" roughness={0.92} />
        </mesh>
      ))}
      {[-0.105, -0.015, 0.075].map((z, index) => (
        <mesh key={`side-stripe-${index}`} position={[outward * 0.174, 0.008, z]} rotation={[-0.45, 0, 0.12 * outward]} castShadow>
          <boxGeometry args={[0.018, 0.085, 0.022]} />
          <meshStandardMaterial color={index === 1 ? "#98c62c" : "#0b6038"} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
