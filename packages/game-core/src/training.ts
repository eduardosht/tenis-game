export type Vector2 = Readonly<{ x: number; z: number }>;
export type Vector3 = Readonly<{ x: number; y: number; z: number }>;

export * from "./match.js";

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

export type PlayerActionState = Readonly<{
  phase: "grounded" | "diving" | "recovering";
  elapsedSeconds: number;
  diveDirection: Vector2;
}>;

export type PlayerActionSettings = PlayerMovementSettings & Readonly<{
  jumpStaminaCost: number;
  diveStaminaCost: number;
  diveDistanceMeters: number;
  diveDurationSeconds: number;
  diveRecoverySeconds: number;
}>;

export type PlayerActionResult = Readonly<{
  position: Vector2;
  stamina: number;
  action: PlayerActionState;
  jumpStarted: boolean;
  diveStarted: boolean;
}>;

export type HitQuality = "Perfect" | "Good" | "Miss";

export type AssistedShotSettings = Readonly<{
  halfWidth: number;
  halfLength: number;
  netClearance: number;
  netHeight: number;
  ballRadius: number;
  landingMarginMeters: number;
  elevationLimitDegrees: number;
  netSafetyMarginMeters: number;
  searchSteps: number;
}>;

export type AssistedShot = Readonly<{
  target: Vector2;
  velocity: Vector3;
}>;

export type ServiceBoxBounds = Readonly<{
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}>;

export type LandingPrediction = Readonly<{
  x: number;
  z: number;
  timeSeconds: number;
}>;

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

export function movementWithPowers(
  settings: PlayerMovementSettings,
  poisoned: boolean,
  movementScale: number,
  staminaScale: number,
): PlayerMovementSettings {
  if (!poisoned && movementScale === 1 && staminaScale === 1) return settings;
  return {
    ...settings,
    walkSpeed: (poisoned ? settings.sprintSpeed / 3 : settings.walkSpeed) * movementScale,
    sprintSpeed: settings.sprintSpeed * (poisoned ? 2 / 3 : 1) * movementScale,
    staminaRegenPerSecond: settings.staminaRegenPerSecond * staminaScale,
    sprintDrainPerSecond: settings.sprintDrainPerSecond * staminaScale,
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

/** Applies local movement, stamina costs, and the dive/recovery lockout. Jump height stays in Rapier. */
export function stepPlayerActions(
  position: Vector2,
  action: PlayerActionState,
  input: Readonly<{
    movement: MovementInput;
    jumpPressed: boolean;
    divePressed: boolean;
    grounded: boolean;
  }>,
  deltaSeconds: number,
  stamina: number,
  infiniteStamina: boolean,
  settings: PlayerActionSettings,
  bounds: CourtMovementBounds,
): PlayerActionResult {
  const safePosition = clampToOwnSide(position, bounds);
  if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
    return {
      position: safePosition,
      stamina,
      action,
      jumpStarted: false,
      diveStarted: false,
    };
  }

  if (action.phase === "diving") {
    const remainingSeconds = Math.max(0, settings.diveDurationSeconds - action.elapsedSeconds);
    const stepSeconds = Math.min(deltaSeconds, remainingSeconds);
    const positionAfterDive = clampToOwnSide(
      {
        x:
          safePosition.x +
          action.diveDirection.x * settings.diveDistanceMeters *
            (stepSeconds / settings.diveDurationSeconds),
        z:
          safePosition.z +
          action.diveDirection.z * settings.diveDistanceMeters *
            (stepSeconds / settings.diveDurationSeconds),
      },
      bounds,
    );
    const elapsedSeconds = action.elapsedSeconds + deltaSeconds;
    return {
      position: positionAfterDive,
      stamina: infiniteStamina ? settings.staminaMax : stamina,
      action:
        elapsedSeconds >= settings.diveDurationSeconds
          ? { ...action, phase: "recovering", elapsedSeconds: 0 }
          : { ...action, elapsedSeconds },
      jumpStarted: false,
      diveStarted: false,
    };
  }

  if (action.phase === "recovering") {
    const elapsedSeconds = action.elapsedSeconds + deltaSeconds;
    const recovery = movePlayer(
      safePosition,
      { x: 0, z: 0, sprint: false },
      deltaSeconds,
      stamina,
      infiniteStamina,
      settings,
      bounds,
    );
    return {
      position: safePosition,
      stamina: recovery.stamina,
      action:
        elapsedSeconds >= settings.diveRecoverySeconds
          ? { phase: "grounded", elapsedSeconds: 0, diveDirection: { x: 0, z: -1 } }
          : { ...action, elapsedSeconds },
      jumpStarted: false,
      diveStarted: false,
    };
  }

  const hasDiveStamina = infiniteStamina || stamina >= settings.diveStaminaCost;
  if (input.divePressed && input.grounded && hasDiveStamina) {
    const direction = normalizeMovement(input.movement);
    const diveDirection =
      direction.x === 0 && direction.z === 0 ? { x: 0, z: -1 } : direction;
    return {
      position: safePosition,
      stamina: infiniteStamina ? settings.staminaMax : stamina - settings.diveStaminaCost,
      action: { phase: "diving", elapsedSeconds: 0, diveDirection },
      jumpStarted: false,
      diveStarted: true,
    };
  }

  const hasJumpStamina = infiniteStamina || stamina >= settings.jumpStaminaCost;
  const jumpStarted = input.jumpPressed && input.grounded && hasJumpStamina;
  const movement = movePlayer(
    safePosition,
    input.movement,
    deltaSeconds,
    jumpStarted && !infiniteStamina ? stamina - settings.jumpStaminaCost : stamina,
    infiniteStamina,
    settings,
    bounds,
  );
  return {
    position: movement.position,
    stamina: movement.stamina,
    action,
    jumpStarted,
    diveStarted: false,
  };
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

/** Returns a trajectory that reaches the physical net below its top when a shot cannot clear it. */
export function findNetImpactVelocity(
  start: Vector3,
  targetX: number,
  speed: number,
  gravityY: number,
  netHeight: number,
  ballRadius: number,
): Vector3 | null {
  if (
    !Number.isFinite(targetX) ||
    !Number.isFinite(netHeight) ||
    !Number.isFinite(ballRadius) ||
    netHeight <= ballRadius * 2
  ) {
    return null;
  }

  const bottom = ballRadius + 0.12;
  const top = netHeight - ballRadius - 0.08;
  const heightSteps = 32;
  for (let index = 0; index <= heightSteps; index += 1) {
    const y = bottom + ((top - bottom) * index) / heightSteps;
    const velocity = calculateBallisticVelocity(
      start,
      { x: targetX, y, z: 0 },
      speed,
      gravityY,
    );
    if (velocity && velocity.z < 0) return velocity;
  }

  return null;
}

export function calculateShotStaminaCost(
  chargeRatio: number,
  isSmash: boolean,
  settings: Readonly<{
    staminaMax: number;
    staminaCostPerFullCharge: number;
    smashStaminaCostRatio: number;
  }>,
): number {
  const charge = clamp(Number.isFinite(chargeRatio) ? chargeRatio : 0, 0, 1);
  if (isSmash) {
    const maxStamina = Number.isFinite(settings.staminaMax) ? Math.max(0, settings.staminaMax) : 0;
    const smashCostRatio = Number.isFinite(settings.smashStaminaCostRatio)
      ? clamp(settings.smashStaminaCostRatio, 0, 1)
      : 0;
    return maxStamina * smashCostRatio;
  }

  const regularCost = Number.isFinite(settings.staminaCostPerFullCharge)
    ? Math.max(0, settings.staminaCostPerFullCharge)
    : 0;
  return regularCost * charge;
}

/** Maps a right-button smash charge to a strong, capped provisional multiplier. */
export function calculateSmashPowerMultiplier(
  chargeRatio: number,
  minimumMultiplier: number,
  maximumMultiplier: number,
): number {
  const maximum = Number.isFinite(maximumMultiplier) ? Math.max(1, maximumMultiplier) : 1;
  const minimum = Number.isFinite(minimumMultiplier)
    ? clamp(minimumMultiplier, 1, maximum)
    : 1;
  const charge = Math.sqrt(clamp(Number.isFinite(chargeRatio) ? chargeRatio : 0, 0, 1));
  return minimum + (maximum - minimum) * charge;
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

/**
 * Finds the nearest assisted landing point that clears the net and stays in the opponent's court.
 * This is an aiming helper; Rapier remains responsible for integrating the live ball.
 */
export function findAssistedOpponentShot(
  start: Vector3,
  requestedAim: Vector2,
  speed: number,
  gravityY: number,
  retention: number,
  settings: AssistedShotSettings,
  chargeRatio?: number,
): AssistedShot | null {
  const courtBounds: CourtMovementBounds = {
    halfWidth: settings.halfWidth,
    halfLength: settings.halfLength,
    sideRunoff: 0,
    baselineRunoff: 0,
    netClearance: settings.netClearance,
  };
  const requested = clampAimToOpponentHalf(
    requestedAim,
    courtBounds,
    settings.landingMarginMeters,
  );
  const safeCenter = {
    x: 0,
    z: -(settings.netClearance + settings.halfLength) / 2,
  };
  const assistedAim = applyAimRetention(requested, safeCenter, retention);
  // Human returns use lateral aim only. The robot retains its safe landing search.
  if (chargeRatio !== undefined && start.z > 0 && gravityY < 0) {
    const charge = clamp(chargeRatio, 0, 1);
    const advance = clamp(1 - start.z / settings.halfLength, -0.2, 1);
    const depth = settings.halfLength * (0.32 + 0.61 * charge + 0.36 * advance * charge ** 2);
    const target = { x: assistedAim.x, z: -depth };
    const dx = target.x - start.x;
    const dz = target.z - start.z;
    const dy = settings.ballRadius - start.y;
    const g = -gravityY;
    // At fraction f of flight the arc rises g*T²*f*(1-f)/2 above the chord.
    const f = start.z / -dz;
    const clearance = settings.netHeight + settings.ballRadius + settings.netSafetyMarginMeters;
    const minTime = Math.sqrt(2 * Math.max(0, clearance - start.y - f * dy) / (g * f * (1 - f)));
    const pace = Math.min(29, speed * 0.54 + 5.8 + 5.4 * charge);
    const time = Math.max(minTime, Math.hypot(dx, dz) / pace);
    const velocity = { x: dx / time, y: dy / time + g * time / 2, z: dz / time };
    return { target, velocity };
  }
  const deepOpponentAim = {
    x: assistedAim.x,
    z: -settings.halfLength + settings.landingMarginMeters,
  };
  const aimPaths = [
    { start: assistedAim, end: safeCenter },
    { start: deepOpponentAim, end: safeCenter },
  ];

  for (const path of aimPaths) {
    for (let index = 0; index <= settings.searchSteps; index += 1) {
      const amount = settings.searchSteps === 0 ? 1 : index / settings.searchSteps;
      const target = {
        x: path.start.x + (path.end.x - path.start.x) * amount,
        z: path.start.z + (path.end.z - path.start.z) * amount,
      };
      if (target.z >= -settings.netClearance) continue;

      const velocity = calculateBallisticVelocity(
        start,
        { x: target.x, y: settings.ballRadius, z: target.z },
        speed,
        gravityY,
      );
      if (!velocity || velocity.z >= 0) continue;

      const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
      const elevationDegrees = Math.abs(
        Math.asin(Math.max(-1, Math.min(1, velocity.y / speed))) * (180 / Math.PI),
      );
      if (horizontalSpeed <= Number.EPSILON || elevationDegrees > settings.elevationLimitDegrees) {
        continue;
      }

      const netCrossingSeconds = -start.z / velocity.z;
      if (netCrossingSeconds <= 0) continue;
      const heightAtNet =
        start.y +
        velocity.y * netCrossingSeconds +
        0.5 * gravityY * netCrossingSeconds ** 2;
      const safeNetHeight =
        settings.netHeight + settings.ballRadius + settings.netSafetyMarginMeters;
      if (heightAtNet < safeNetHeight) continue;

      return { target, velocity };
    }
  }

  return null;
}

/** Mirrors the assisted rally shot so an opponent on the far side can return the ball safely. */
export function findAssistedFarSideShot(
  start: Vector3,
  requestedAim: Vector2,
  speed: number,
  gravityY: number,
  retention: number,
  settings: AssistedShotSettings,
): AssistedShot | null {
  const shot = findAssistedOpponentShot(
    { x: start.x, y: start.y, z: -start.z },
    { x: requestedAim.x, z: -requestedAim.z },
    speed,
    gravityY,
    retention,
    settings,
  );
  if (!shot) return null;
  return {
    target: { x: shot.target.x, z: -shot.target.z },
    velocity: { x: shot.velocity.x, y: shot.velocity.y, z: -shot.velocity.z },
  };
}

/** Finds a server-generated serve trajectory that lands inside one specific diagonal service box. */
export function findAssistedServiceShot(
  start: Vector3,
  requestedAim: Vector2,
  speed: number,
  gravityY: number,
  netHeight: number,
  ballRadius: number,
  elevationLimitDegrees: number,
  netSafetyMarginMeters: number,
  box: ServiceBoxBounds,
  searchSteps = 8,
): AssistedShot | null {
  if (
    !isFiniteVector3(start) || !isFiniteVector2(requestedAim) ||
    !Number.isFinite(speed) || speed <= 0 || !Number.isFinite(gravityY) ||
    !Number.isFinite(netHeight) || !Number.isFinite(ballRadius) ||
    !Number.isFinite(elevationLimitDegrees) || !Number.isFinite(netSafetyMarginMeters) ||
    !Number.isSafeInteger(searchSteps) || searchSteps < 1 ||
    ![box.minX, box.maxX, box.minZ, box.maxZ].every(Number.isFinite) ||
    box.minX > box.maxX || box.minZ > box.maxZ
  ) return null;

  const requested = {
    x: clamp(requestedAim.x, box.minX, box.maxX),
    z: clamp(requestedAim.z, box.minZ, box.maxZ),
  };
  const candidates: Vector2[] = [];
  for (let xIndex = 0; xIndex <= searchSteps; xIndex += 1) {
    const x = box.minX + (box.maxX - box.minX) * (xIndex / searchSteps);
    for (let zIndex = 0; zIndex <= searchSteps; zIndex += 1) {
      const z = box.minZ + (box.maxZ - box.minZ) * (zIndex / searchSteps);
      candidates.push({ x, z });
    }
  }
  candidates.sort((left, right) =>
    distanceSquared(left, requested) - distanceSquared(right, requested),
  );

  for (const target of candidates) {
    const velocity = calculateBallisticVelocity(
      start,
      { x: target.x, y: ballRadius, z: target.z },
      speed,
      gravityY,
    );
    if (!velocity || velocity.z >= 0) continue;
    const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
    const elevationDegrees = Math.abs(
      Math.asin(Math.max(-1, Math.min(1, velocity.y / speed))) * (180 / Math.PI),
    );
    if (horizontalSpeed <= Number.EPSILON || elevationDegrees > elevationLimitDegrees) continue;

    const crossingSeconds = -start.z / velocity.z;
    if (crossingSeconds <= 0) continue;
    const heightAtNet = start.y + velocity.y * crossingSeconds + 0.5 * gravityY * crossingSeconds ** 2;
    if (heightAtNet < netHeight + ballRadius + netSafetyMarginMeters) continue;
    return { target, velocity };
  }
  return null;
}

/** Predicts the next ground contact for a freely flying ball without changing its physics state. */
export function predictBallLanding(
  position: Vector3,
  velocity: Vector3,
  gravityY: number,
  groundY = 0,
): LandingPrediction | null {
  if (
    !isFiniteVector3(position) ||
    !isFiniteVector3(velocity) ||
    !Number.isFinite(gravityY) ||
    !Number.isFinite(groundY) ||
    position.y < groundY
  ) {
    return null;
  }

  const height = position.y - groundY;
  let timeSeconds: number;
  if (Math.abs(gravityY) < Number.EPSILON) {
    if (velocity.y >= 0) return null;
    timeSeconds = -height / velocity.y;
  } else {
    const discriminant = velocity.y ** 2 - 2 * gravityY * height;
    if (discriminant < 0) return null;
    const root = Math.sqrt(discriminant);
    const candidates = [(-velocity.y - root) / gravityY, (-velocity.y + root) / gravityY];
    const descending = candidates
      .filter((time) => time >= 0 && velocity.y + gravityY * time <= 0)
      .sort((a, b) => a - b);
    const firstDescending = descending[0];
    if (firstDescending === undefined) return null;
    timeSeconds = firstDescending;
  }

  if (!Number.isFinite(timeSeconds) || timeSeconds < 0) return null;
  return {
    x: position.x + velocity.x * timeSeconds,
    z: position.z + velocity.z * timeSeconds,
    timeSeconds,
  };
}

function isFiniteVector3(value: Vector3): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
}

function isFiniteVector2(value: Vector2): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.z);
}

function distanceSquared(left: Vector2, right: Vector2): number {
  return (left.x - right.x) ** 2 + (left.z - right.z) ** 2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function createCurveFlight(start: Vector3, velocity: Vector3, gravity: number, radius: number, direction: number) {
  const landing = predictBallLanding(start, velocity, gravity, radius);
  if (!direction || !landing || landing.timeSeconds < 0.15) return null;
  return { startX: start.x, vx: velocity.x, landing, direction, elapsed: 0 };
}

export type CurveFlight = NonNullable<ReturnType<typeof createCurveFlight>>;

// Sample a smooth S around the original shot. Finish before ground contact so
// the bounce inherits the original velocity, including in slow motion.
export function curveVelocityX(flight: CurveFlight, x: number, dt: number, halfWidth: number) {
  const duration = flight.landing.timeSeconds * 0.96;
  if (flight.elapsed >= duration) return flight.vx;
  flight.elapsed += dt;
  const u = Math.min(1, flight.elapsed / duration);
  const base = flight.startX + flight.vx * flight.elapsed;
  const wave = Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u);
  const space = Math.max(0, halfWidth - Math.abs(base) - 0.12);
  const amplitude = Math.min(2.35, duration * 2.4, space);
  return (base + flight.direction * amplitude * wave - x) / dt;
}

// Work in the receiver's local coordinates (+z). A lifted contact guarantees
// clearance even for a ball scooped up right beside the net.
export function flashReturn(contact: Vector3, halfWidth: number, halfLength: number, gravity: number, radius: number) {
  const x = Math.max(-halfWidth + 0.3, Math.min(halfWidth - 0.3, contact.x));
  const start = { x, y: Math.max(1.25, contact.y), z: Math.max(0.7, Math.min(halfLength - 0.2, contact.z)) };
  const distance = start.z + halfLength - 2.2;
  const duration = Math.max(0.98, distance / 17);
  const velocity = { x: 0, y: (radius - start.y) / duration - gravity * duration / 2, z: -distance / duration };
  return { start, velocity };
}
