import { createRef, useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import { createBeanPoseSolver, type BeanVisualPose } from "./bean-pose";
import { updateLimbGeometry } from "./bean-limb";
import { BeanLimb } from "./BeanLimb";
import { BeanFace, BeanHand, Wristband } from "./BeanDetails";
import { Racket } from "./Racket";
import { TennisShoe } from "./TennisShoe";
import {
  createBeanBodyGeometry,
  createBeanHeadbandGeometry,
  createBeanShoeGeometry,
  createBeanShoeSoleGeometry,
  createTerryclothTexture,
} from "./mascot-model";

const armUp = new THREE.Vector3(0, 1, 0);

export function createBeanRig(racketScale = trainingDefaults.racket.modelScale) {
  return {
    racketScale,
    solve: createBeanPoseSolver(racketScale),
    torso: createRef<THREE.Group>(),
    racket: createRef<THREE.Group>(),
    pose: null as BeanVisualPose | null,
    leftArm: createRef<THREE.Mesh>(),
    rightArm: createRef<THREE.Mesh>(),
    leftLeg: createRef<THREE.Mesh>(),
    rightLeg: createRef<THREE.Mesh>(),
    leftHand: createRef<THREE.Group>(),
    freeFingers: Array.from({ length: 5 }, () => createRef<THREE.Mesh>()),
    rightHand: createRef<THREE.Group>(),
    leftShoe: createRef<THREE.Group>(),
    rightShoe: createRef<THREE.Group>(),
    leftBand: createRef<THREE.Mesh>(),
    rightBand: createRef<THREE.Mesh>(),
    direction: new THREE.Vector3(),
  };
}

export type BeanRig = ReturnType<typeof createBeanRig>;

export function applyBeanPose(rig: BeanRig, pose: BeanVisualPose) {
  rig.pose = pose;
  if (rig.torso.current) {
    rig.torso.current.position.copy(pose.bodyPosition);
    rig.torso.current.position.y += 0.88;
    const { x, y, z } = pose.bodyRotation;
    rig.torso.current.rotation.set(x, y, z);
  }
  const place = (group: THREE.Group | null, position: THREE.Vector3, rotation: THREE.Quaternion) => {
    if (!group) return;
    group.position.copy(position);
    group.quaternion.copy(rotation);
  };
  place(rig.racket.current, pose.racketPosition, pose.gripRotation);
  place(rig.leftHand.current, pose.leftArm.end, pose.leftPalm);
  for (let i = 0; i < rig.freeFingers.length; i++) {
    const weights = rig.freeFingers[i]!.current?.morphTargetInfluences;
    if (!weights) continue;
    // The outer fingers lead. The thumb settles last over the index.
    const delay = i === 4 ? 0.23 : (3 - i) * 0.035;
    const amount = 2 * THREE.MathUtils.clamp((pose.leftCurl - delay) / (1 - delay), 0, 1);
    weights[0] = 1 - Math.abs(1 - amount);
    weights[1] = Math.max(0, amount - 1);
  }
  place(rig.rightHand.current, pose.grip, pose.gripRotation);
  place(rig.leftShoe.current, pose.leftLeg.shoe, pose.leftLeg.rotation);
  place(rig.rightShoe.current, pose.rightLeg.shoe, pose.rightLeg.rotation);
  for (const name of ["leftArm", "rightArm", "leftLeg", "rightLeg"] as const) {
    const mesh = rig[name].current;
    if (!mesh) continue;
    const { start, joint, end } = pose[name];
    const arm = name === "leftArm" || name === "rightArm";
    updateLimbGeometry(mesh.geometry, start, joint, end, arm ? "arm" : "leg", rig.direction);
    if (arm) {
      const band = name === "leftArm" ? rig.leftBand.current : rig.rightBand.current;
      if (!band) continue;
      band.position.copy(end).addScaledVector(rig.direction, name === "rightArm" ? -0.085 : -0.045);
      band.quaternion.setFromUnitVectors(armUp, rig.direction);
    }
  }
}

export function BeanModel({
  rig, variant, color, bodyColor = color, glow = 0, smash = false, ballRef, bodyMaterial,
}: {
  rig: BeanRig;
  variant: "training" | "online" | "lobby" | "robot";
  color: string;
  bodyColor?: string;
  glow?: number;
  smash?: boolean;
  ballRef?: RefObject<THREE.Mesh | null>;
  bodyMaterial?: RefObject<THREE.MeshStandardMaterial | null>;
}) {
  const prefix = variant === "online" || variant === "lobby" ? variant + "-" : "";
  const bodyGeometry = useMemo(createBeanBodyGeometry, []);
  const headbandGeometry = useMemo(createBeanHeadbandGeometry, []);
  const headbandTexture = useMemo(createTerryclothTexture, []);
  const shoeGeometry = useMemo(createBeanShoeGeometry, []);
  const shoeSoleGeometry = useMemo(createBeanShoeSoleGeometry, []);

  useEffect(() => () => {
    bodyGeometry.dispose();
    headbandGeometry.dispose();
    headbandTexture.dispose();
    shoeGeometry.dispose();
    shoeSoleGeometry.dispose();
  }, [bodyGeometry, headbandGeometry, headbandTexture, shoeGeometry, shoeSoleGeometry]);

  return (
    <group>
      <group ref={rig.torso} position={[0, 0.88, 0]}>
        <mesh name={prefix + "mascot-bean-body"} geometry={bodyGeometry} castShadow receiveShadow>
          <meshStandardMaterial ref={bodyMaterial} color={bodyColor} vertexColors roughness={0.41}
            emissive={color} emissiveIntensity={glow} />
        </mesh>
        <mesh name={prefix + "mascot-headband"} geometry={headbandGeometry} position={[0, 0.68, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={headbandTexture} bumpMap={headbandTexture} bumpScale={0.003} roughness={0.96} side={THREE.DoubleSide} />
        </mesh>
        <BeanFace {...(ballRef && { ball: ballRef })} color={color} />
      </group>
      {(["leftArm", "rightArm", "leftLeg", "rightLeg"] as const).map(name => (
        <BeanLimb compact={variant === "robot" || variant === "lobby"} key={name} ref={rig[name]} color={color} />
      ))}
      <Wristband ref={rig.leftBand} texture={headbandTexture} />
      <Wristband ref={rig.rightBand} texture={headbandTexture} />
      <group ref={rig.leftHand}><BeanHand side="left" color={color} freeFingers={rig.freeFingers} /></group>
      <group ref={rig.rightHand} scale={rig.racketScale / trainingDefaults.racket.modelScale}><BeanHand side="right" color={color} trainingGrip /></group>
      <group ref={rig.racket}>
        <Racket scale={rig.racketScale} smash={smash} />
      </group>
      {(["left", "right"] as const).map(side => (
        <group key={side} ref={side === "left" ? rig.leftShoe : rig.rightShoe}>
          <TennisShoe geometry={shoeGeometry} soleGeometry={shoeSoleGeometry} side={side}
            shoeName={variant === "robot" ? "practice-tennis-shoe" : prefix + "mascot-tennis-shoe"} position={[0, 0, 0]} />
        </group>
      ))}
    </group>
  );
}
