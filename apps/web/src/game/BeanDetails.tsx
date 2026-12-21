import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import {
  type HandSide,
  beanEyePose,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createWristbandGeometry,
  createTrainingGrip,
  createTrainingFreeFingers,
  createMascotFingers,
  createMascotPalmGeometry,
} from "./mascot-model";

export function BeanFace({ color, ball }: { color: string; ball?: RefObject<THREE.Mesh | null> }) {
  const face = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Vector3(), []);
  const gaze = useMemo(() => new THREE.Vector2(), []);
  const rim = useMemo(createBeanFaceRimGeometry, []);
  const panel = useMemo(createBeanFaceGeometry, []);
  const eye = useMemo(createBeanEyeGeometry, []);
  const edge = useMemo(() => new THREE.Color(color).multiplyScalar(0.69), [color]);
  useEffect(() => () => {
    rim.dispose();
    panel.dispose();
    eye.dispose();
  }, [rim, panel, eye]);

  useFrame((_, delta) => {
    if (!ball || !face.current || !left.current || !right.current) return;
    const object = ball.current;
    if (object?.visible) face.current.worldToLocal(object.getWorldPosition(target));
    else target.set(0, 0.333, -1);
    const distance = Math.max(1, -target.z);
    gaze.x = THREE.MathUtils.damp(gaze.x, Math.tanh(3 * target.x / distance), 14, delta);
    gaze.y = THREE.MathUtils.damp(gaze.y, Math.tanh(3 * (target.y - 0.333) / distance), 14, delta);
    for (const side of [-1, 1] as const) {
      const pivot = side < 0 ? left.current : right.current;
      const pose = beanEyePose(side, gaze.x, gaze.y);
      pivot.position.set(...pose.position);
      pivot.rotation.y = pose.yaw;
    }
  });

  return (
    <group ref={face}>
      <mesh name="mascot-face-rim" geometry={rim}>
        <meshStandardMaterial color={edge} roughness={0.66} />
      </mesh>
      <mesh name="mascot-face-panel" geometry={panel}>
        <meshStandardMaterial color="#fff8f1" vertexColors roughness={0.54} />
      </mesh>
      {([-1, 1] as const).map(side => {
        const pose = beanEyePose(side);
        return (
          <group key={side} ref={side < 0 ? left : right} name={`eye-pivot-${side}`} position={pose.position} rotation={[0, pose.yaw, 0]}>
            <mesh name="mascot-eye" geometry={eye}>
              <meshStandardMaterial color="#0b0d14" roughness={0.3} />
            </mesh>
            <mesh position={[0.011, 0.034, -0.021]}>
              <sphereGeometry args={[0.007, 10, 8]} />
              <meshBasicMaterial color="#fffdf6" toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function BeanHand({ color, side, trainingGrip = false, freeFingers }: {
  color: string;
  side: HandSide;
  trainingGrip?: boolean;
  freeFingers?: RefObject<THREE.Mesh | null>[];
}) {
  const gripping = side === "right";
  const { palm, fingers } = useMemo(() => {
    if (side === "right" && trainingGrip) return createTrainingGrip();
    const fingers = side === "left" && freeFingers ? createTrainingFreeFingers() : createMascotFingers(side);
    return { palm: createMascotPalmGeometry(side), fingers };
  }, [side, trainingGrip, freeFingers]);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.44 }), [color]);

  useEffect(() => () => {
    palm.dispose();
    for (const finger of fingers) finger.dispose();
  }, [palm, fingers]);
  useEffect(() => () => material.dispose(), [material]);

  return (
    <group name={`mascot-${side}-hand`}>
      <mesh name={gripping ? "mascot-grip-palm" : "mascot-palm"} geometry={palm} material={material} castShadow />
      {fingers.map((geometry, index) => (
        <mesh key={index} ref={freeFingers?.[index]} name={gripping ? "mascot-grip-finger" : "mascot-finger"}
          args={[geometry, material]} castShadow />
      ))}
    </group>
  );
}

export function Wristband({ texture, ...props }: {
  texture: THREE.Texture;
  ref?: RefObject<THREE.Mesh | null>;
  position?: [number, number, number] | THREE.Vector3;
  quaternion?: THREE.Quaternion;
  rotation?: [number, number, number];
}) {
  const geometry = useMemo(createWristbandGeometry, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh {...props} geometry={geometry} castShadow>
      <meshStandardMaterial map={texture} roughness={0.96} />
    </mesh>
  );
}
