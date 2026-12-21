import { trainingDefaults } from "@tennis-duel/game-config";
import { advanceGaitPhase } from "../game/bean-footwork";

export type AnimationMovement = Readonly<{ x: number; z: number }>;

const REMOTE_MOVEMENT_SMOOTHING_SECONDS = 0.09;

export function getOnlineFacingYaw(isLocalPlayer: boolean): number {
  return isLocalPlayer ? 0 : Math.PI;
}

export function getOnlineAnimationMovement(
  deltaX: number,
  deltaZ: number,
  deltaSeconds: number,
  referenceSpeed: number,
): AnimationMovement {
  if (
    !Number.isFinite(deltaX) || !Number.isFinite(deltaZ) ||
    !Number.isFinite(deltaSeconds) || deltaSeconds <= 0 ||
    !Number.isFinite(referenceSpeed) || referenceSpeed <= 0
  ) return { x: 0, z: 0 };

  const x = deltaX / deltaSeconds / referenceSpeed;
  const z = deltaZ / deltaSeconds / referenceSpeed;
  const magnitude = Math.hypot(x, z);
  if (magnitude <= 1) return { x, z };
  return { x: x / magnitude, z: z / magnitude };
}

/** Smooths remote gait inputs across interpolation segment changes without moving the avatar. */
export function smoothOnlineAnimationMovement(
  current: AnimationMovement,
  target: AnimationMovement,
  deltaSeconds: number,
): AnimationMovement {
  const elapsed = Number.isFinite(deltaSeconds) ? Math.max(0, Math.min(deltaSeconds, 0.1)) : 0;
  const amount = 1 - Math.exp(-elapsed / REMOTE_MOVEMENT_SMOOTHING_SECONDS);
  const currentX = Number.isFinite(current.x) ? current.x : 0;
  const currentZ = Number.isFinite(current.z) ? current.z : 0;
  const targetX = Number.isFinite(target.x) ? target.x : 0;
  const targetZ = Number.isFinite(target.z) ? target.z : 0;
  return {
    x: currentX + (targetX - currentX) * amount,
    z: currentZ + (targetZ - currentZ) * amount,
  };
}

/** Track only rendered travel, after prediction or remote interpolation. */
export function createOnlineStride(local: boolean) {
  const facing = local ? 1 : -1;
  const { sprintSpeed } = trainingDefaults.player;
  let previous: AnimationMovement | undefined;
  let movement = { x: 0, z: 0 };
  let phase = 0;
  return (position: AnimationMovement, delta: number, sprinting: boolean) => {
    const dx = previous ? (position.x - previous.x) * facing : 0;
    const dz = previous ? (position.z - previous.z) * facing : 0;
    const distance = Math.hypot(dx, dz);
    // A correction, dash or long pause must not become a giant footstep.
    const valid = Number.isFinite(position.x) && Number.isFinite(position.z);
    const reset = !previous || !valid || distance >= 1 || delta > 0.25 || !(delta > 0);
    previous = valid ? { x: position.x, z: position.z } : undefined;
    if (reset) {
      phase = 0;
      movement = { x: 0, z: 0 };
    } else {
      phase = advanceGaitPhase(phase, distance, sprinting);
      const sampled = getOnlineAnimationMovement(dx, dz, delta, sprintSpeed);
      movement = local ? sampled : smoothOnlineAnimationMovement(movement, sampled, delta);
    }
    return {
      reset, movement, gaitPhase: phase, distance: reset ? 0 : distance,
      velocity: { x: movement.x * sprintSpeed, z: movement.z * sprintSpeed },
    };
  };
}
