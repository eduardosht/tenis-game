import { useEffect, useMemo, type RefObject } from "react";
import type { Mesh } from "three";
import { createLimbGeometry } from "./bean-limb";

export function BeanLimb({ ref, color, compact = false }: { compact?: boolean; ref: RefObject<Mesh | null>; color: string }) {
  const geometry = useMemo(() => createLimbGeometry(compact), [compact]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh ref={ref} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
}
