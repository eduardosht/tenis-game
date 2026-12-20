import { Canvas, useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { LobbyBean } from "./LobbyCharacter";

const CHARACTER_COLORS = { blue: "#0866DF", red: "#FF644F" } as const;

export function LobbyCharacterPreview({ color }: { color: keyof typeof CHARACTER_COLORS }) {
  const characterColor = CHARACTER_COLORS[color];
  return (
    <div className="lobby-character-preview" data-testid="lobby-color-preview" data-color={color}>
      <Canvas
        aria-label={`Prévia 3D do personagem ${color === "blue" ? "azul" : "vermelho"}`}
        camera={{ position: [0, 1, -4.75], fov: 36, near: 0.1, far: 20 }}
        dpr={[1, 1.25]}
        flat
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
        role="img"
      >
        <PreviewCamera />
        <hemisphereLight args={["#fffaf4", "#ffd3b2", 1.8]} />
        <directionalLight position={[3, 3, 3]} intensity={4.3} />
        <directionalLight position={[-3, 5, -4]} intensity={2.1} />
        <LobbyBean color={characterColor} position={[0, 0, 0]} scale={1} spin />
      </Canvas>
    </div>
  );
}

function PreviewCamera() {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.lookAt(0, 0.96, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}
