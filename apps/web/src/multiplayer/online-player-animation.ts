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
