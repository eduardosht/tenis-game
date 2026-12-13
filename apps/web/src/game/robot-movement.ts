export type CourtPoint = Readonly<{ x: number; z: number }>;

/** Alternates safe cross-court targets to keep the player's footwork active. */
export function getRobotRallyTarget(returnCount: number, halfWidth: number, halfLength: number): CourtPoint {
  const index = Math.max(0, Math.floor(returnCount));
  const side = index % 2 === 0 ? 1 : -1;
  const depth = index % 3 === 0 ? 2.3 : 4.5;
  return {
    x: side * Math.min(2.2, Math.max(0, halfWidth - 0.8)),
    z: halfLength - depth,
  };
}

/** Advances the training robot toward a court target without teleporting. */
export function moveRobotTowardTarget(
  position: CourtPoint,
  target: CourtPoint,
  speedMetersPerSecond: number,
  deltaSeconds: number,
): CourtPoint {
  if (
    !Number.isFinite(position.x) || !Number.isFinite(position.z) ||
    !Number.isFinite(target.x) || !Number.isFinite(target.z) ||
    !Number.isFinite(speedMetersPerSecond) || !Number.isFinite(deltaSeconds)
  ) return position;

  const dx = target.x - position.x;
  const dz = target.z - position.z;
  const distance = Math.hypot(dx, dz);
  const step = Math.min(distance, Math.max(0, speedMetersPerSecond) * Math.max(0, deltaSeconds));
  if (distance <= Number.EPSILON || step === 0) return position;
  return {
    x: position.x + dx / distance * step,
    z: position.z + dz / distance * step,
  };
}
