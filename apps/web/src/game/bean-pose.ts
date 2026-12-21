import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import type { CharacterAnimationInput, CharacterPose } from "./character-animation";
import { createFootwork, type CourtRoot } from "./bean-footwork";
import { TRAINING_GRIP_WRIST } from "./mascot-model";
import { calculateGuardedPose, serveTiming } from "./racket-animation";
import { getRacketGripOffset } from "./racket-model";

export type Limb = { start: Vector3; joint: Vector3; end: Vector3 };
export type Foot = Limb & { shoe: Vector3; rotation: Quaternion };
export type BeanVisualPose = CharacterPose & {
  leftArm: Limb;
  rightArm: Limb;
  leftLeg: Foot;
  rightLeg: Foot;
  support: "left" | "right" | null;
  leftPalm: Quaternion;
  leftCurl: number;
  racketPosition: Vector3;
  grip: Vector3;
  gripRotation: Quaternion;
};

export const LEFT_ARM_REST = -0.45;
export const LEG_SPREAD = 0.12;
const guard = calculateGuardedPose(trainingDefaults.racket.animation, {});
const limb = (): Limb => ({ start: new Vector3(), joint: new Vector3(), end: new Vector3() });
const foot = (): Foot => ({ ...limb(), shoe: new Vector3(), rotation: new Quaternion() });
const { smoothstep, lerp } = MathUtils;

// Curl follows the existing stride and stroke clocks, including shortened charges.
function freeHandCurl(input: CharacterAnimationInput, moving: number, swing: number) {
  const relaxed = 0.22;
  if (input.serveProgress !== undefined) {
    const p = input.serveProgress;
    return relaxed * (1 - smoothstep(p, 0.06, 0.22) + smoothstep(p, 0.48, 0.84));
  }
  if (input.actionPhase === "diving" || input.actionPhase === "recovering") {
    return lerp(relaxed, 0.45, smoothstep(input.diveProgress, 0, 0.45));
  }
  const stride = relaxed + 0.56 * moving - 0.14 * swing;
  if (input.swingKind !== "regular" && input.swingKind !== "smash") return stride;
  const phase = input.swingProgress ?? 0;
  const preparation = Math.max(stride, relaxed + 0.32 * smoothstep(input.chargeRatio, 0, 1));
  // The free hand closes as it drives back on a forehand, and spreads to
  // counterbalance the hitting arm as it crosses the chest on a backhand.
  const contact = input.swingSide === "backhand" ? 0.13 : 0.97;
  const drive = lerp(preparation, contact, smoothstep(phase, 0, 0.45));
  return lerp(drive, stride, smoothstep(phase, 0.56, 1));
}

// Scratch space is local to one Bean. Only the renderer uses these transforms.
// In particular, serve toss and sensor positions always use the simulation pose.
export function createBeanPoseSolver(racketScale = trainingDefaults.racket.modelScale) {
  const gripOffset = getRacketGripOffset(racketScale);
  const wrist = TRAINING_GRIP_WRIST.clone().multiplyScalar(racketScale / trainingDefaults.racket.modelScale);
  const leftArm = limb(), rightArm = limb(), leftLeg = foot(), rightLeg = foot();
  const leftPalm = new Quaternion(), gripRotation = new Quaternion(), grip = new Vector3();
  const torso = new Vector3(), torsoRotation = new Quaternion(), upper = new Quaternion();
  const euler = new Euler(), axis = new Vector3(), pole = new Vector3(), offset = new Vector3();

  const stride = new Vector3(), target = new Vector3();
  let previousTime: number | undefined;
  let leadingSide = 1;
  let travel = 0;
  const feet = createFootwork();
  const lower = new Quaternion();
  const racketPosition = new Vector3(), courtUp = new Vector3();
  const guardRotation = new Quaternion().setFromEuler(new Euler(guard.rotation.x, guard.rotation.y, guard.rotation.z));
  let wasJumping = false, landedAt = -Infinity;

  function placeFoot(out: Foot, side: number, x: number, z: number, knee: number,
    plant: number, load: number, airborne: number) {
    out.start.set(side * 0.18 + torso.x, torso.y - 0.31, torso.z + 0.035);
    feet.step(out, side);
    if (airborne > 0) {
      upper.setFromEuler(euler.set(x, 0, z + side * LEG_SPREAD));
      offset.set(0, -0.18, 0).applyQuaternion(upper);
      pole.set(side * 0.22, 0.35, 0.06).add(offset);
      upper.multiply(lower.setFromEuler(euler.set(knee, 0, 0)));
      offset.set(0, -0.09, -0.07).applyQuaternion(upper).add(pole);
      out.shoe.lerp(offset, airborne);
      out.rotation.slerp(upper, airborne);
    }
    const front = side === leadingSide;
    if (plant > 0) {
      // Cancel root travel for the brief flat-footed contact. The trailing
      // heel rolls up while the leading knee travels over the shoe.
      const lift = front ? 0 : 0.36 * load;
      // A lateral step already includes the width between the hips.
      const lateral = Math.abs(stride.x);
      const reach = front ? 0.45 - 0.21 * lateral - travel : -0.56 + 0.3 * lateral;
      offset.set(side * 0.34, 0.102 + 0.318 * Math.sin(lift), 0).addScaledVector(stride, reach);
      out.shoe.lerp(offset, plant);
      out.rotation.slerp(upper.setFromEuler(euler.set(-lift, 0, 0)), plant);
    }
  }

  function bendLeg(out: Foot, side: number, plant: number, load: number, quiet: number) {
    const front = side === leadingSide;
    out.end.set(-side * 0.016, 0.075, 0.07).applyQuaternion(out.rotation).add(out.shoe);
    feet.knee(out, side);
    out.joint.lerp(offset.set(side * 0.31, 0.34, -0.12), quiet);
    offset.lerpVectors(out.start, out.end, 0.5);
    if (front) {
      // The thigh flattens under load. Keep the knee high enough to
      // expose the shin above the shoe as weight crosses the planted foot.
      offset.x += side * 0.145;
      offset.y = 0.465 - 0.02 * load;
      offset.z -= 0.1;
      offset.addScaledVector(stride, 0.215);
    } else {
      offset.z -= 0.045;
    }
    out.joint.lerp(offset, plant);
    return axis.subVectors(out.joint, out.start).angleTo(offset.subVectors(out.end, out.joint));
  }

  function solveElbow(turn: number, reach: number) {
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
    joint.z -= turn * 0.16 - reach * 0.085;
    joint.y -= turn * 0.115 + reach * 0.055;
    joint.x += turn * 0.08 - reach * 0.025;
  }

  return function resolveBeanPose(
    base: CharacterPose,
    input: CharacterAnimationInput & { servePreparation?: number },
    racket: ReturnType<typeof calculateGuardedPose>,
    velocity: { x: number; z: number },
    root?: CourtRoot,
  ): BeanVisualPose {
    const phase = input.swingProgress ?? 0;
    const grounded = input.actionPhase === "grounded" && input.serveProgress === undefined;
    const stroke = grounded && input.swingKind === "regular";
    const groundedForehand = stroke && input.swingSide === "forehand";
    const speed = Math.hypot(velocity.x, velocity.z);
    const { walkSpeed, sprintSpeed } = trainingDefaults.player;
    const running = smoothstep(speed, walkSpeed, sprintSpeed);
    target.set(velocity.x, 0, velocity.z).normalize().multiplyScalar(running);
    // Pass through a neutral step on reversal instead of swapping planted legs.
    if (previousTime === undefined || !groundedForehand) {
      stride.copy(target);
    } else {
      const dt = Math.max(0, input.elapsedSeconds - previousTime);
      stride.add(offset.subVectors(target, stride).clampLength(0, dt * 10));
    }
    const strength = stride.length();
    const contactHeight = input.contactHeight ?? 1.12;
    const lowBall = stroke ? 1 - smoothstep(contactHeight, 0.45, 1.1) : 0;
    const low = groundedForehand ? lowBall : 0;
    const load = low * smoothstep(phase, 0, 0.4) * (1 - smoothstep(phase, 0.58, 1));
    if (load < 0.1 || strength < 0.25 || previousTime === undefined) {
      leadingSide = target.x < -0.15 ? -1 : 1;
    }
    const dt = previousTime === undefined || input.elapsedSeconds < previousTime
      ? 1 : input.elapsedSeconds - previousTime;
    previousTime = input.elapsedSeconds;
    const plant = smoothstep(strength, 0, 1) * smoothstep(low, 0, 0.95)
      * smoothstep(phase, 0, 0.42) * (1 - smoothstep(phase, 0.59, 1));
    travel = MathUtils.clamp(phase - 0.5, -0.08, 0.12) * trainingDefaults.racket.swingDurationSeconds * sprintSpeed;
    const gait = feet.begin(dt, input.gaitPhase ?? 0, velocity, grounded, plant);
    const jumping = input.actionPhase === "jumping";
    if (wasJumping && grounded) landedAt = input.elapsedSeconds;
    wasJumping = jumping;
    const sinceLanding = input.elapsedSeconds - landedAt;
    const absorb = grounded ? smoothstep(sinceLanding, 0, 0.05) * (1 - smoothstep(sinceLanding, 0.05, 0.21)) : 0;
    const recovery = input.actionPhase === "recovering" ? Math.sin(Math.PI * input.diveProgress) : 0;
    const airborne = jumping ? smoothstep(input.jumpHeight, 0, 0.32) : smoothstep(input.diveProgress, 0, 0.62);
    const still = grounded && speed < 0.01 && (stroke || !input.swingKind);
    const high = stroke ? smoothstep(contactHeight, 1.12, 1.65) * Math.sin(Math.PI * phase) : 0;
    const cross = stroke && !groundedForehand ? smoothstep(phase, 0, 0.42) * (1 - smoothstep(phase, 0.54, 1)) : 0;
    const dive = input.actionPhase === "diving" || input.actionPhase === "recovering";
    const diveBlend = smoothstep(input.diveProgress, 0, 0.3);
    let ready = (1 - smoothstep(input.chargeRatio, 0, 0.55)) * (1 - smoothstep(phase, 0, 0.32))
      + smoothstep(phase, 0.78, 1);
    if (dive) ready = 1 - diveBlend;
    if (input.serveProgress !== undefined) ready = smoothstep(input.serveProgress, 0.82, 1);
    const turn = load * smoothstep(phase, 0.12, 0.5);

    // Load the outside foot before the strings cross the chest. Keep the
    // shoulder turned through a high contact and unwind on the finish.
    const backhand = stroke && input.swingSide === "backhand";
    const prepare = backhand ? smoothstep(input.chargeRatio, 0.22, 0.92) : 0;
    const shoulderTurn = backhand ? smoothstep(contactHeight, 0.76, 1.1) : 0;
    const coil = lerp(prepare, shoulderTurn, smoothstep(phase, 0, 0.28))
      * (1 - smoothstep(phase, 0.4, 0.91));
    const bodyPosition = {
      x: base.bodyPosition.x + 0.035 * plant * leadingSide + 0.045 * gait.weight * ready - 0.35 * coil,
      y: lerp(still ? base.bodyPosition.y * 0.25 : base.bodyPosition.y, -0.025, plant)
        - 0.05 * ready * (1 - gait.moving) - 0.075 * absorb - 0.055 * recovery + 0.045 * high,
      z: base.bodyPosition.z + 0.085 * load + 0.26 * coil,
    };
    const bodyRotation = {
      x: base.bodyRotation.x - 0.04 * plant + 0.14 * coil,
      y: lerp(base.bodyRotation.y + 0.44 * turn, 1.54, coil),
      z: base.bodyRotation.z - 0.06 * plant + 0.04 * coil,
    };
    torso.set(bodyPosition.x, 0.88 + bodyPosition.y, bodyPosition.z);
    torsoRotation.setFromEuler(euler.set(bodyRotation.x, bodyRotation.y, bodyRotation.z));

    const leftArmRotationX = lerp(base.leftArmRotationX, -1.32, load);
    const leftArmRotationZ = base.leftArmRotationZ - 0.28 * load;
    leftArm.start.set(-0.49, -0.05, -0.04).applyQuaternion(torsoRotation).add(torso);
    upper.setFromEuler(euler.set(leftArmRotationX, 0, LEFT_ARM_REST + leftArmRotationZ)).premultiply(torsoRotation);
    leftArm.joint.set(0, -0.31, -0.035).applyQuaternion(upper).add(leftArm.start);
    leftPalm.setFromEuler(euler.set(base.leftElbowRotationX, 0, 0)).premultiply(upper);
    leftArm.end.set(0, -0.286, -0.04).applyQuaternion(leftPalm).add(leftArm.joint);
    // In guard the free hand comes towards the center without taking the handle.
    // During the stride it counters the right foot, then yields to the stroke.
    const chargeBalance = grounded && input.swingKind === "regular"
      ? gait.moving * 0.78 * (1 - smoothstep(phase, 0, 0.38)) : 0;
    // Start the free arm's return before the feet settle, over the entire finish.
    const returnToGuard = stroke ? smoothstep(phase, 0.5, 1) : 0;
    const balance = Math.max(returnToGuard, Math.max(ready, chargeBalance) * (1 - plant))
      * (1 - (input.servePreparation ?? 0));
    const leftCurl = freeHandCurl(input, gait.moving, gait.swing);
    if (balance > 0) {
      const { moving, swing } = gait;
      // Sweep outwards around the hip between the guard and the first step.
      const sweep = 4 * moving * (1 - moving);
      leftArm.joint.lerp(offset.set(-0.52 - 0.04 * moving, 0.55 - 0.04 * moving - 0.08 * swing - 0.08 * sweep,
        -0.32 + 0.32 * moving - 0.13 * swing + 0.15 * sweep), balance);
      leftArm.end.lerp(offset.set(-0.22 - 0.46 * moving - 0.09 * sweep, 0.65 - 0.055 * moving + 0.1 * swing,
        -0.59 + 0.39 * moving - 0.39 * swing), balance);
      // Let the wrist follow the forearm through the stride instead of
      // keeping the palm turned upwards as the elbow swings behind the hip.
      const pitch = 1.76 - 1.11 * moving + 1.25 * swing;
      leftPalm.slerp(upper.setFromEuler(euler.set(pitch, 0, 0.78 - 1.2 * moving)), balance);
    }
    // The relaxed fingers can hang 28 cm below the palm.
    if (grounded && (stroke || !input.swingKind)) leftArm.end.y = Math.max(0.31, leftArm.end.y);
    // Sink only the mesh origin into the shoulder, preserving the toss hand.
    leftArm.start.set(-0.38, -0.05, -0.04).applyQuaternion(torsoRotation).add(torso);
    const twist = -0.6 - 0.77 * balance - 0.45 * load + 0.3 * cross;
    leftPalm.multiply(upper.setFromEuler(euler.set(0, twist, 0)));

    if (balance > 0) {
      // Leave space behind the wristband when the wrist sweeps past the elbow.
      axis.set(0, -1, 0).applyQuaternion(leftPalm);
      const along = offset.subVectors(leftArm.end, leftArm.joint).dot(axis);
      leftArm.joint.addScaledVector(axis, Math.min(0, along - 0.18));
    }

    if (input.serveProgress !== undefined || input.servePreparation) {
      // The simulation anchors the ball 0.094 m beyond the wrist. Cup it
      // against the palm, easing the visual offset out after release.
      const release = serveTiming.release / serveTiming.duration;
      const hold = input.serveProgress === undefined ? input.servePreparation ?? 0
        : 1 - smoothstep(input.serveProgress, release, release + 0.17);
      offset.set(0, 0.016, 0.054 + trainingDefaults.ball.visualRadius * 1.32).applyQuaternion(leftPalm);
      leftArm.end.addScaledVector(offset, hold);
      leftArm.joint.addScaledVector(offset, 0.42 * hold);
    }

    // Bring the shoulder around first, then lift the grip above the elbow.
    // Fade into the original follow-through as the runner leaves the support.
    const reach = plant * turn * (1 - smoothstep(phase, 0.5, 0.72));
    const { x, y, z } = racket.rotation;
    // Roll around the local string normal. The center and plane of the
    // string bed stay fixed, and the wrist follows the handle throughout.
    const drop = smoothstep(phase, 0, 0.26) * (1 - smoothstep(phase, 0.26, 0.5));
    const through = smoothstep(phase, 0, 0.36) * (1 - smoothstep(phase, 0.55, 0.75));
    const roll = lowBall * (groundedForehand ? 0.55 * drop + 0.34 * through : -0.46 * drop);
    // Let the racket head rise above the hand instead of raising the
    // whole forearm to eye level. Only the in-plane angle changes.
    const open = shoulderTurn * smoothstep(phase, 0.18, 0.4) * (1 - smoothstep(phase, 0.53, 0.82));
    const handleAngle = lerp(1.56, 1.17, smoothstep(contactHeight, 1.1, 1.4));
    const lift = Math.max(0, handleAngle - z) * open;
    gripRotation.setFromEuler(euler.set(x, y, z - roll - 0.095 * reach + lift));
    racketPosition.copy(racket.position);
    // With no target the legacy dive sweeps the racket through the ground as
    // the root tips forward. Lift only the rendered follow-through, never a hit.
    if (dive) {
      const tilt = -Math.PI / 2 * smoothstep(input.diveProgress, 0, 1);
      courtUp.set(0, Math.cos(tilt), -Math.sin(tilt));
      if (input.contactHeight === undefined) {
        // Sweep ahead of the face as the body becomes horizontal. The
        // forearm recovers on the same arc, with the strings clear of the clay.
        const extension = smoothstep(input.diveProgress, 0.18, 0.88);
        const forward = 1.32 + 0.77 * extension;
        const height = 0.49 - 0.23 * extension - input.jumpHeight;
        racketPosition.set(0.24 + 0.3 * (1 - extension),
          height * courtUp.y + forward * courtUp.z,
          height * courtUp.z - forward * courtUp.y).lerp(guard.position, 1 - diveBlend);
        gripRotation.setFromEuler(euler.set(-1.48 - tilt, 0, 0.55))
          .slerp(guardRotation, 1 - diveBlend);
        const handleY = offset.copy(gripOffset).applyQuaternion(gripRotation).dot(courtUp);
        const centerY = racketPosition.dot(courtUp) + input.jumpHeight;
        const vertical = axis.copy(courtUp).applyQuaternion(upper.copy(gripRotation).invert());
        const rim = Math.hypot(0.29 * vertical.x, 0.37 * vertical.y) + 0.06;
        racketPosition.addScaledVector(courtUp, Math.max(0, rim - centerY, 0.2 - handleY - centerY));
      }
    }
    grip.copy(gripOffset).applyQuaternion(gripRotation).add(racketPosition);
    rightArm.end.copy(wrist).applyQuaternion(gripRotation).add(grip);
    rightArm.start.set(
      0.38 - 0.02 * load - 0.065 * reach,
      -0.05 + 0.13 * load + 0.01 * reach,
      -0.04 - 0.08 * load - 0.10 * reach,
    ).applyQuaternion(torsoRotation).add(torso);
    rightArm.start.z -= 0.115 * cross;
    rightArm.start.y += 0.075 * high;
    solveElbow(turn * (1 - smoothstep(phase, 0.52, 0.75)), reach);
    rightArm.joint.z -= 0.14 * open;

    if (dive) {
      const clearance = rightArm.joint.dot(courtUp) + input.jumpHeight;
      rightArm.joint.addScaledVector(courtUp, Math.max(0, 0.12 - clearance));
    }

    placeFoot(leftLeg, -1, base.leftLegRotationX, base.leftLegRotationZ, base.leftKneeRotationX, plant, load, airborne);
    placeFoot(rightLeg, 1, base.rightLegRotationX, base.rightLegRotationZ, base.rightKneeRotationX, plant, load, airborne);
    const lead = plant > 0.99 && running > 0.99 ? leadingSide : 0;
    const support = root ? feet.pin(leftLeg, rightLeg, root, lead)
      : lead === 0 ? null : lead > 0 ? "right" : "left";
    const quiet = input.serveProgress === undefined ? (1 - gait.moving) * (1 - airborne) * (1 - absorb) : ready;
    const leftKneeRotationX = bendLeg(leftLeg, -1, plant, load, quiet);
    const rightKneeRotationX = bendLeg(rightLeg, 1, plant, load, quiet);

    return {
      ...base, bodyPosition, bodyRotation, leftArmRotationX, leftArmRotationZ,
      leftKneeRotationX, rightKneeRotationX, leftArm, rightArm, leftLeg, rightLeg,
      support, leftPalm, leftCurl, racketPosition, grip, gripRotation,
    };
  };
}
