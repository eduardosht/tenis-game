import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import type { CharacterAnimationInput, CharacterPose } from "./character-animation";
import { GRIP_WRIST } from "./mascot-model";
import type { calculateGuardedPose } from "./racket-animation";
import { getRacketGripOffset } from "./racket-model";

export type Limb = { start: Vector3; joint: Vector3; end: Vector3 };
type Foot = Limb & { shoe: Vector3; rotation: Quaternion };
export type BeanVisualPose = CharacterPose & {
  leftArm: Limb;
  rightArm: Limb;
  leftLeg: Foot;
  rightLeg: Foot;
  support: "right" | null;
  leftPalm: Quaternion;
  grip: Vector3;
  gripRotation: Quaternion;
};

export const LEFT_ARM_REST = -0.45;
export const LEG_SPREAD = 0.12;
const gripOffset = getRacketGripOffset(trainingDefaults.racket.modelScale);
const limb = (): Limb => ({ start: new Vector3(), joint: new Vector3(), end: new Vector3() });
const foot = (): Foot => ({ ...limb(), shoe: new Vector3(), rotation: new Quaternion() });
const { smoothstep, lerp } = MathUtils;

// Scratch space is local to one Bean. Only the renderer uses these transforms.
// In particular, serve toss and sensor positions always use the simulation pose.
export function createBeanPoseSolver() {
  const leftArm = limb(), rightArm = limb(), leftLeg = foot(), rightLeg = foot();
  const leftPalm = new Quaternion(), gripRotation = new Quaternion(), grip = new Vector3();
  const torso = new Vector3(), torsoRotation = new Quaternion(), upper = new Quaternion();
  const euler = new Euler(), axis = new Vector3(), pole = new Vector3(), offset = new Vector3();

  let previousTime: number | undefined;
  let stance = 0;

  function leg(out: Foot, side: number, x: number, z: number, knee: number, plant: number, load: number) {
    upper.setFromEuler(euler.set(x, 0, z + side * LEG_SPREAD));
    out.start.set(side * 0.22, 0.35, 0.06);
    out.joint.set(0, -0.18, 0).applyQuaternion(upper).add(out.start);
    out.rotation.setFromEuler(euler.set(knee, 0, 0)).premultiply(upper);
    out.shoe.set(0, -0.09, -0.07).applyQuaternion(out.rotation).add(out.joint);
    // The old hip pivot drives the foot, but the open thigh ring must stay
    // inside the body even when the serve or smash lifts the torso.
    out.start.set(side * 0.18 + torso.x, torso.y - 0.31, torso.z + 0.035);
    out.joint.y += 0.085;

    // Blend into the split stance. Keep the front sole level while the hips
    // move over it and let the rear foot roll onto its toe.
    const front = side > 0;
    const lift = front ? 0 : load * 0.36;
    out.shoe.lerp(offset.set(front ? 0.485 : -0.51, 0.102 + 0.29 * Math.sin(lift), front ? -0.49 : 0.36), plant);
    out.rotation.slerp(upper.setFromEuler(euler.set(-lift, 0, 0)), plant);
    out.end.set(-side * 0.016, 0.075, 0.07).applyQuaternion(out.rotation).add(out.shoe);
    if (plant === 0) return knee;
    // Aim the knee along the shoe, with a rounded bend in front of the ankle.
    if (front) {
      offset.set(0.51, 0.385 - 0.049 * load, -0.47 - 0.035 * load);
    } else {
      offset.lerpVectors(out.start, out.end, 0.5);
      offset.z -= 0.055;
    }
    out.joint.lerp(offset, plant);
    const bend = axis.subVectors(out.joint, out.start).angleTo(offset.subVectors(out.end, out.joint));
    return lerp(knee, bend, plant);
  }

  function solveElbow(turn: number) {
    const { start, joint, end } = rightArm;
    axis.subVectors(end, start);
    const distance = axis.length();
    axis.normalize();
    // Project an outward/downward bend direction onto the plane normal to
    // shoulder → wrist. Soften the reach limit rather than snapping straight.
    pole.set(0.94, -0.75, -0.64).applyQuaternion(torsoRotation);
    pole.addScaledVector(axis, -pole.dot(axis));
    const bend = 0.275 * (1 - smoothstep(distance, 0.32, 0.77)) + 0.036;
    joint.lerpVectors(start, end, 0.5).addScaledVector(pole, bend / Math.max(0.55, pole.length()));
    // Leave room for the forearm as it crosses the rounded belly.
    joint.z -= turn * 0.105;
    joint.x += turn * 0.055;
  }

  return function resolveBeanPose(
    base: CharacterPose,
    input: CharacterAnimationInput,
    racket: ReturnType<typeof calculateGuardedPose>,
  ): BeanVisualPose {
    const phase = input.swingProgress ?? 0;
    const groundedForehand = input.actionPhase === "grounded" && input.swingKind === "regular"
      && input.swingSide === "forehand" && input.serveProgress === undefined;
    const stationary = 1 - Math.min(1, Math.hypot(input.movement.x, input.movement.z));
    // Release support on input immediately. Only blend the visual weight,
    // so a key press during the swing cannot snap the open stance shut.
    const dt = previousTime === undefined ? 0 : Math.max(0, input.elapsedSeconds - previousTime);
    stance = previousTime === undefined || !groundedForehand
      ? stationary
      : stance + MathUtils.clamp(stationary - stance, -dt * 7, dt * 7);
    previousTime = input.elapsedSeconds;
    const strength = groundedForehand ? smoothstep(stance, 0, 1) : 0;
    const prepare = smoothstep(input.chargeRatio, 0, 1);
    const plant = strength * lerp(prepare, 1, smoothstep(phase, 0, 0.26)) * (1 - smoothstep(phase, 0.67, 1));
    const low = 1 - smoothstep(input.contactHeight ?? 1.12, 0.45, 1.1);
    const load = low * smoothstep(phase, 0, 0.32) * (1 - smoothstep(phase, 0.55, 0.93));
    const drive = plant * load;
    const turn = drive * smoothstep(phase, 0.18, 0.5);

    const bodyPosition = {
      x: base.bodyPosition.x + 0.045 * drive,
      y: base.bodyPosition.y - 0.025 * plant,
      z: base.bodyPosition.z + 0.045 * plant + 0.08 * turn,
    };
    const bodyRotation = {
      x: base.bodyRotation.x - 0.08 * drive,
      y: base.bodyRotation.y + 0.58 * turn,
      z: base.bodyRotation.z - 0.06 * drive,
    };
    torso.set(bodyPosition.x, 0.88 + bodyPosition.y, bodyPosition.z);
    torsoRotation.setFromEuler(euler.set(bodyRotation.x, bodyRotation.y, bodyRotation.z));

    const leftArmRotationX = base.leftArmRotationX - 1.75 * drive;
    const leftArmRotationZ = base.leftArmRotationZ - 0.28 * plant;
    leftArm.start.set(-0.49, -0.05, -0.04).applyQuaternion(torsoRotation).add(torso);
    upper.setFromEuler(euler.set(leftArmRotationX, 0, LEFT_ARM_REST + leftArmRotationZ)).premultiply(torsoRotation);
    leftArm.joint.set(0, -0.31, -0.035).applyQuaternion(upper).add(leftArm.start);
    leftPalm.setFromEuler(euler.set(base.leftElbowRotationX, 0, 0)).premultiply(upper);
    leftArm.end.set(0, -0.286, -0.04).applyQuaternion(leftPalm).add(leftArm.joint);
    // Sink only the mesh origin into the shoulder, preserving the toss hand.
    leftArm.start.set(-0.38, -0.05, -0.04).applyQuaternion(torsoRotation).add(torso);
    leftPalm.multiply(upper.setFromEuler(euler.set(0, -0.6, 0)));

    const { x, y, z } = racket.rotation;
    gripRotation.setFromEuler(euler.set(x, y, z));
    grip.copy(gripOffset).applyQuaternion(gripRotation).add(racket.position);
    rightArm.end.copy(GRIP_WRIST).applyQuaternion(gripRotation).add(grip);
    rightArm.start.set(0.38, -0.05, -0.04).applyQuaternion(torsoRotation).add(torso);
    solveElbow(turn);

    const leftKneeRotationX = leg(leftLeg, -1, base.leftLegRotationX, base.leftLegRotationZ, base.leftKneeRotationX, plant, load);
    const rightKneeRotationX = leg(rightLeg, 1, base.rightLegRotationX, base.rightLegRotationZ, base.rightKneeRotationX, plant, load);

    return {
      ...base, bodyPosition, bodyRotation, leftArmRotationX, leftArmRotationZ,
      leftKneeRotationX, rightKneeRotationX, leftArm, rightArm, leftLeg, rightLeg,
      support: stationary === 1 && plant > 0.99 ? "right" : null, leftPalm, grip, gripRotation,
    };
  };
}
