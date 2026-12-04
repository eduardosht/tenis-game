export type Vector2 = Readonly<{ x: number; z: number }>;
export type Vector3 = Readonly<{ x: number; y: number; z: number }>;

export type MovementInput = Readonly<{
  x: number;
  z: number;
  sprint: boolean;
}>;

export type CourtMovementBounds = Readonly<{
  halfWidth: number;
  halfLength: number;
  sideRunoff: number;
  baselineRunoff: number;
  netClearance: number;
}>;

export type PlayerMovementSettings = Readonly<{
  walkSpeed: number;
  sprintSpeed: number;
  staminaMax: number;
  sprintDrainPerSecond: number;
  staminaRegenPerSecond: number;
}>;

export type MovementResult = Readonly<{
  position: Vector2;
  stamina: number;
  sprinting: boolean;
}>;

export type HitQuality = "Perfect" | "Good" | "Miss";

export type HitTimingSettings = Readonly<{
  idealContactSeconds: number;
  perfectWindowSeconds: number;
  goodWindowSeconds: number;
}>;

export type ShotSettings = Readonly<{
  initialSpeed: number;
  rallySpeedIncrement: number;
  maxSpeedMultiplier: number;
  minimumChargeMultiplier: number;
  maximumChargeMultiplier: number;
  goodHitPowerMultiplier: number;
  minimumStaminaPowerMultiplier: number;
}>;

export function normalizeMovement(input: Pick<MovementInput, "x" | "z">): Vector2 {
  if (!Number.isFinite(input.x) || !Number.isFinite(input.z)) {
    return { x: 0, z: 0 };
  }

  const length = Math.hypot(input.x, input.z);
  if (length === 0 || length <= 1) {
    return { x: input.x, z: input.z };
  }

  return { x: input.x / length, z: input.z / length };
}

export function clampToOwnSide(
  position: Vector2,
  bounds: CourtMovementBounds,
): Vector2 {
  return {
    x: clamp(position.x, -(bounds.halfWidth + bounds.sideRunoff), bounds.halfWidth + bounds.sideRunoff),
    z: clamp(position.z, bounds.netClearance, bounds.halfLength + bounds.baselineRunoff),
  };
}

export function movePlayer(
  position: Vector2,
  input: MovementInput,
  deltaSeconds: number,
  stamina: number,
  infiniteStamina: boolean,
  settings: PlayerMovementSettings,
  bounds: CourtMovementBounds,
): MovementResult {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
    return { position: clampToOwnSide(position, bounds), stamina, sprinting: false };
  }

  const direction = normalizeMovement(input);
  const hasMovement = direction.x !== 0 || direction.z !== 0;
  const canSprint = input.sprint && hasMovement && (infiniteStamina || stamina > 0);
  const speed = canSprint ? settings.sprintSpeed : settings.walkSpeed;
  const nextPosition = clampToOwnSide(
    {
      x: position.x + direction.x * speed * deltaSeconds,
      z: position.z + direction.z * speed * deltaSeconds,
    },
    bounds,
  );

  const nextStamina = infiniteStamina
    ? settings.staminaMax
    : clamp(
        stamina +
          (canSprint ? -settings.sprintDrainPerSecond : settings.staminaRegenPerSecond) *
            deltaSeconds,
        0,
        settings.staminaMax,
      );

  return { position: nextPosition, stamina: nextStamina, sprinting: canSprint };
}

export function clampAimToOpponentHalf(
  target: Vector2,
  bounds: CourtMovementBounds,
  margin: number,
): Vector2 {
  return {
    x: clamp(target.x, -Math.max(0, bounds.halfWidth - margin), Math.max(0, bounds.halfWidth - margin)),
    z: clamp(target.z, -bounds.halfLength + margin, -bounds.netClearance),
  };
}

/** Pulls a less accurate shot toward the center of the opponent's half. */
export function applyAimRetention(
  target: Vector2,
  center: Vector2,
  retention: number,
): Vector2 {
  const accuracy = clamp(retention, 0, 1);
  return {
    x: center.x + (target.x - center.x) * accuracy,
    z: center.z + (target.z - center.z) * accuracy,
  };
}

export function classifyHitTiming(
  contactSeconds: number,
  settings: HitTimingSettings,
): HitQuality {
  if (!Number.isFinite(contactSeconds) || contactSeconds < 0) {
    return "Miss";
  }

  const offset = Math.abs(contactSeconds - settings.idealContactSeconds);
  if (offset <= settings.perfectWindowSeconds) {
    return "Perfect";
  }
  if (offset <= settings.goodWindowSeconds) {
    return "Good";
  }
  return "Miss";
}

export function calculateShotSpeed(
  successfulRallies: number,
  chargeRatio: number,
  quality: Exclude<HitQuality, "Miss">,
  staminaRatio: number,
  settings: ShotSettings,
): number {
  const charge = clamp(chargeRatio, 0, 1);
  const stamina = clamp(staminaRatio, 0, 1);
  const chargeMultiplier =
    settings.minimumChargeMultiplier +
    (settings.maximumChargeMultiplier - settings.minimumChargeMultiplier) * charge;
  const qualityMultiplier = quality === "Perfect" ? 1 : settings.goodHitPowerMultiplier;
  const staminaMultiplier =
    settings.minimumStaminaPowerMultiplier +
    (1 - settings.minimumStaminaPowerMultiplier) * stamina;
  const cap = settings.initialSpeed * settings.maxSpeedMultiplier;
  const rallySpeed =
    settings.initialSpeed + Math.max(0, successfulRallies) * settings.rallySpeedIncrement;

  return Math.min(rallySpeed * chargeMultiplier * qualityMultiplier * staminaMultiplier, cap);
}

/** Returns a launch velocity that reaches target in the lower ballistic arc, or null if unreachable. */
export function calculateBallisticVelocity(
  start: Vector3,
  target: Vector3,
  speed: number,
  gravityY: number,
): Vector3 | null {
  if (
    !isFiniteVector3(start) ||
    !isFiniteVector3(target) ||
    !Number.isFinite(speed) ||
    speed <= 0 ||
    !Number.isFinite(gravityY)
  ) {
    return null;
  }

  const dx = target.x - start.x;
  const dz = target.z - start.z;
  const horizontalDistance = Math.hypot(dx, dz);
  if (horizontalDistance < Number.EPSILON) {
    return null;
  }

  const dy = target.y - start.y;
  const gravity = Math.abs(gravityY);
  if (gravity < Number.EPSILON) {
    const distance = Math.hypot(horizontalDistance, dy);
    return {
      x: (dx / distance) * speed,
      y: (dy / distance) * speed,
      z: (dz / distance) * speed,
    };
  }

  const k = (gravity * horizontalDistance * horizontalDistance) / (2 * speed * speed);
  const discriminant =
    horizontalDistance * horizontalDistance - 4 * k * (k + dy);
  if (discriminant < 0) {
    return null;
  }

  const root = Math.sqrt(discriminant);
  const tanAngle = (2 * (k + dy)) / (horizontalDistance + root);
  const horizontalSpeed = speed / Math.sqrt(1 + tanAngle * tanAngle);

  return {
    x: (dx / horizontalDistance) * horizontalSpeed,
    y: horizontalSpeed * tanAngle,
    z: (dz / horizontalDistance) * horizontalSpeed,
  };
}

function isFiniteVector3(value: Vector3): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
