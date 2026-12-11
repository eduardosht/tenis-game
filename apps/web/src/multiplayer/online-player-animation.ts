export type AnimationMovement = Readonly<{ x: number; z: number }>;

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
