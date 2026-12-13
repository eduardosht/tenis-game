import type { TrainingConfig } from "@tennis-duel/game-config";

export type CharacterActionPhase = "grounded" | "jumping" | "diving" | "recovering";

export type CharacterAnimationInput = {
  elapsedSeconds: number;
  movement: { x: number; z: number };
  sprinting: boolean;
  actionPhase: CharacterActionPhase;
  jumpHeight: number;
  diveProgress: number;
  chargeRatio: number;
  swingProgress?: number;
  swingKind?: "regular" | "smash" | "dive";
  serveProgress?: number;
  preparationBlend?: number;
  contactHeight?: number;
  gaitPhase?: number;
  swingSide?: "forehand" | "backhand";
};

export type PlayerRootRotation = { x: number; y: number; z: number };

export type CharacterPose = {
  bodyPosition: { x: number; y: number; z: number };
  bodyRotation: { x: number; y: number; z: number };
  leftLegRotationX: number;
  rightLegRotationX: number;
  leftLegRotationZ: number;
  rightLegRotationZ: number;
  leftKneeRotationX: number;
  rightKneeRotationX: number;
  leftArmRotationX: number;
  leftArmRotationZ: number;
  leftElbowRotationX: number;
};

type CharacterAnimationSettings = Omit<
  TrainingConfig["player"]["animation"],
  | "sideStepSwingRadians"
  | "sideStepBodySwayRadians"
  | "sideStepArmSwingRadians"
  | "kneeBendRadians"
  | "elbowBendRadians"
  | "headingTurnRadiansPerSecond"
  | "smashBodyLiftMeters"
  | "smashPreparationLeanRadians"
> & {
  sideStepSwingRadians?: number;
  sideStepBodySwayRadians?: number;
  sideStepArmSwingRadians?: number;
  kneeBendRadians?: number;
  elbowBendRadians?: number;
  headingTurnRadiansPerSecond?: number;
  smashBodyLiftMeters?: number;
  smashPreparationLeanRadians?: number;
};

const LEGACY_SIDE_STEP_DEFAULTS = {
  swingRadians: 0.34,
  bodySwayRadians: 0.035,
  armSwingRadians: 0.12,
  kneeBendRadians: 0.62,
  elbowBendRadians: 0.52,
  headingTurnRadiansPerSecond: 8.5,
} as const;

/** Calculates provisional, deterministic Bean animation without affecting gameplay physics. */
export function calculateCharacterPose(
  settings: CharacterAnimationSettings,
  input: CharacterAnimationInput,
): CharacterPose {
  const moveX = finiteOrZero(input.movement.x);
  const moveZ = finiteOrZero(input.movement.z);
  const movementLength = Math.hypot(moveX, moveZ);
  const movementAmount = clamp01(movementLength);
  const directionX = movementLength > 0 ? moveX / movementLength : 0;
  const directionZ = movementLength > 0 ? moveZ / movementLength : 0;
  const grounded = input.actionPhase === "grounded";
  const gaitAmount = grounded ? movementAmount : 0;
  const lateralAmount = grounded ? Math.abs(directionX) * movementAmount : 0;
  // A cached workspace package can lag behind the source config during local development.
  // Missing gait tuning must never create NaN transforms and hide the character.
  const sideStepSwingRadians = finiteOrDefault(
    settings.sideStepSwingRadians,
    LEGACY_SIDE_STEP_DEFAULTS.swingRadians,
  );
  const sideStepBodySwayRadians = finiteOrDefault(
    settings.sideStepBodySwayRadians,
    LEGACY_SIDE_STEP_DEFAULTS.bodySwayRadians,
  );
  const sideStepArmSwingRadians = finiteOrDefault(
    settings.sideStepArmSwingRadians,
    LEGACY_SIDE_STEP_DEFAULTS.armSwingRadians,
  );
  const kneeBendRadians = finiteOrDefault(
    settings.kneeBendRadians,
    LEGACY_SIDE_STEP_DEFAULTS.kneeBendRadians,
  );
  const elbowBendRadians = finiteOrDefault(
    settings.elbowBendRadians,
    LEGACY_SIDE_STEP_DEFAULTS.elbowBendRadians,
  );
  const cadence = input.sprinting ? settings.sprintCadenceHz : settings.walkCadenceHz;
  const gaitPhase = input.gaitPhase ?? finiteOrZero(input.elapsedSeconds) * cadence * Math.PI * 2;
  const gaitWave = Math.sin(gaitPhase);
  // A tennis player shuffles laterally while keeping the face aimed at the court.
  // Reserve the fore/aft leg swing for longitudinal movement so side steps do
  // not look like the mascot is running away from the ball.
  const longitudinalAmount = grounded ? Math.abs(directionZ) * movementAmount : 0;
  const longitudinalDirection = directionZ === 0 ? 0 : -Math.sign(directionZ);
  const stride =
    gaitWave * settings.legSwingRadians * longitudinalAmount * longitudinalDirection;
  const sideStep = gaitWave * lateralAmount * Math.sign(directionX);
  const jumpBlend = input.actionPhase === "jumping"
    ? clamp01(Math.max(0, finiteOrZero(input.jumpHeight)) / 0.35)
    : 0;
  const jumpFold = jumpBlend * settings.jumpLegFoldRadians;
  const divePoseAmount = input.actionPhase === "diving" || input.actionPhase === "recovering"
    ? smoothstep(clamp01(input.diveProgress))
    : 0;
  const diveFold = divePoseAmount * settings.diveLegFoldRadians;
  const swingProgress = input.swingProgress === undefined
    ? null
    : clamp01(input.swingProgress);
  const swingArc = swingProgress === null ? 0 : Math.sin(swingProgress * Math.PI);
  const smashPreparation = input.swingKind === "smash"
    ? (swingProgress === null
        ? clamp01(input.chargeRatio)
        : clamp01(input.chargeRatio) * (1 - smoothstep(swingProgress * 2)))
    : 0;
  const smashBodyLiftMeters = finiteOrDefault(settings.smashBodyLiftMeters, 0.12);
  const smashPreparationLeanRadians = finiteOrDefault(
    settings.smashPreparationLeanRadians,
    0.14,
  );
  const groundstroke = input.swingKind === "regular" && input.swingSide !== undefined;
  const side = input.swingSide === "backhand" ? -1 : 1;
  const preparation = 1 - 2 * clamp01(input.preparationBlend ?? Number(side < 0));
  const turn = interpolate(preparation, side, smoothstep((swingProgress ?? 0) * 2));
  const torsoTwist = getTorsoTwist(settings, input.chargeRatio, swingProgress) * turn;
  const shoulderReach = groundstroke ? (1 - turn) * 0.5 * (swingProgress === null
    ? clamp01(input.chargeRatio)
    : interpolate(clamp01(input.chargeRatio), 1, smoothstep(swingProgress * 2)) * (1 - smoothstep((swingProgress - 0.5) * 2))) : 0;
  const low = clamp01(1.12 - (input.contactHeight ?? 1.12));
  const plant = groundstroke && grounded ? swingArc * (1 - movementAmount * 0.55) : 0;
  const backhand = groundstroke && side < 0 && grounded;
  const phase = swingProgress ?? 0;
  const coil = backhand ? interpolate(clamp01(input.chargeRatio * 3), 1, smoothstep(phase / 0.22))
    * (1 - smoothstep((phase - 0.24) / 0.41)) : 0;
  const release = backhand ? smoothstep((phase - 0.32) / 0.35) * (1 - smoothstep((phase - 0.67) / 0.33)) : 0;
  const bend = coil * 0.26 + plant * (0.16 + low * 0.52);
  const p = input.serveProgress ?? 0;
  const pulse = (start: number, peak: number, end: number) =>
    smoothstep((p - start) / (peak - start)) * (1 - smoothstep((p - peak) / (end - peak)));
  const load = pulse(0, 0.44, 0.63);
  const drive = pulse(0.47, 0.65, 0.82);
  const landing = pulse(0.65, 0.8, 1);
  const toss = smoothstep(p / 0.34) * (1 - smoothstep((p - 0.42) / 0.27));
  const bodyBounce = gaitAmount > 0
    ? Math.max(0, Math.sin(gaitPhase * 2)) * settings.bodyBounceMeters * gaitAmount
    : 0;
  const swingLean = swingArc * settings.swingLeanRadians;
  const weightShift = swingArc * settings.weightShiftMeters * turn;

  return {
    bodyPosition: {
      x: sideStep * settings.weightShiftMeters * 0.35 + weightShift - coil * 0.13 + release * 0.07,
      y: bodyBounce + smashPreparation * smashBodyLiftMeters - bend * 0.18 - load * 0.085 + drive * 0.115 - landing * 0.04,
      z: -0.12 * release - 0.09 * landing - 0.05 * plant,
    },
    bodyRotation: {
      x:
        load * 0.13 - landing * 0.25 - bend * 0.19 - movementAmount * longitudinalDirection * settings.forwardLeanRadians -
        swingLean +
        smashPreparation * smashPreparationLeanRadians +
        divePoseAmount * settings.forwardLeanRadians * 0.35,
      y: backhand ? 1.02 * coil + 0.34 * swingArc - 0.54 * release : torsoTwist * (groundstroke ? 2 : 1) + shoulderReach * 0.85 - load * 0.21 + drive * 0.29 + landing * 0.36,
      z:
        coil * 0.14 - release * 0.09 - load * 0.14 + drive * 0.16 - directionX * movementAmount * settings.lateralLeanRadians -
        sideStep * sideStepBodySwayRadians -
        swingArc * swingLean * turn * 0.35,
    },
    leftLegRotationX: stride - bend * 0.5 - load * 0.18 - jumpFold + diveFold * 0.55,
    rightLegRotationX: 0.24 * coil + 0.13 * release - stride - bend * 0.5 - load * 0.18 - landing * 0.41 - jumpFold - diveFold,
    leftLegRotationZ: sideStep * sideStepSwingRadians,
    rightLegRotationZ: -0.19 * coil - sideStep * sideStepSwingRadians,
    leftKneeRotationX:
      bend + load * 0.38 + landing * 0.2 + gaitAmount * (0.08 + Math.max(0, -gaitWave) * kneeBendRadians) +
      jumpBlend * kneeBendRadians +
      divePoseAmount * settings.diveLegFoldRadians * 0.5,
    rightKneeRotationX:
      bend + load * 0.38 + landing * 0.2 + gaitAmount * (0.08 + Math.max(0, gaitWave) * kneeBendRadians) +
      jumpBlend * kneeBendRadians +
      divePoseAmount * settings.diveLegFoldRadians * 0.5,
    leftArmRotationX:
      toss * 2.58 - stride * 0.7 + (groundstroke ? 0.66 * turn : -0.2) * swingArc - divePoseAmount * settings.diveArmReachRadians,
    leftArmRotationZ: -0.46 * release + toss * 0.27 - plant * 0.39 - sideStep * sideStepArmSwingRadians,
    leftElbowRotationX:
      elbowBendRadians * (1 - divePoseAmount) * (1 - toss * 0.86) +
      gaitAmount * Math.max(0, gaitWave) * 0.16,
  };
}

/** Keeps the current facing while backpedaling; forward travel can turn into its direction. */
export function getMovementHeadingTarget(input: {
  movement: { x: number; z: number };
  readyYawRadians: number;
  currentYawRadians?: number;
}) {
  const moveX = finiteOrZero(input.movement.x);
  const moveZ = finiteOrZero(input.movement.z);
  if (Math.hypot(moveX, moveZ) < 0.001) {
    return Number.isFinite(input.readyYawRadians) ? input.readyYawRadians : 0;
  }
  if (moveZ > 0.001) {
    return finiteOrDefault(input.currentYawRadians, input.readyYawRadians);
  }
  if (Math.abs(moveX) > 0.001 && Math.abs(moveZ) <= 0.001) {
    return Number.isFinite(input.readyYawRadians) ? input.readyYawRadians : 0;
  }
  return Math.atan2(moveX, -moveZ);
}

/** Turns toward the requested heading at a bounded angular speed. */
export function advancePlayerHeading(
  currentYaw: number,
  targetYaw: number,
  deltaSeconds: number,
  turnRadiansPerSecond: number,
) {
  const current = finiteOrZero(currentYaw);
  const target = Number.isFinite(targetYaw) ? targetYaw : current;
  const maximumTurn =
    Math.max(0, finiteOrZero(deltaSeconds)) *
    finiteOrDefault(turnRadiansPerSecond, LEGACY_SIDE_STEP_DEFAULTS.headingTurnRadiansPerSecond);
  const remaining = shortestAngleDelta(current, target);
  if (Math.abs(remaining) <= maximumTurn) return target;
  return current + Math.sign(remaining) * maximumTurn;
}

/** Keeps a readable, slightly side-on ready stance and turns into the dive direction. */
export function calculatePlayerRootRotation(input: {
  stanceYawRadians: number;
  diveDirection: { x: number; z: number };
  diveProgress: number;
}): PlayerRootRotation {
  // A stale Vite-optimized config can omit newer animation fields. Keep the
  // transform finite so one missing tuning value cannot hide the whole model.
  const stanceYawRadians = Number.isFinite(input.stanceYawRadians)
    ? input.stanceYawRadians
    : 0;
  const diveDirectionX = finiteOrZero(input.diveDirection.x);
  const diveDirectionZ = finiteOrZero(input.diveDirection.z);
  const progress = smoothstep(clamp01(input.diveProgress));
  const directionLength = Math.hypot(diveDirectionX, diveDirectionZ);
  const diveYaw = directionLength > 0
    ? Math.atan2(-diveDirectionX / directionLength, -diveDirectionZ / directionLength)
    : stanceYawRadians;
  const yawDelta = shortestAngleDelta(stanceYawRadians, diveYaw);

  return {
    x: (-Math.PI / 2) * progress,
    y: stanceYawRadians + yawDelta * progress,
    z: 0,
  };
}

function getTorsoTwist(
  settings: CharacterAnimationSettings,
  chargeRatio: number,
  swingProgress: number | null,
) {
  const charge = clamp01(chargeRatio);
  if (swingProgress === null) return -charge * settings.chargeTwistRadians;
  if (swingProgress <= 0.5) {
    return interpolate(
      -charge * settings.chargeTwistRadians,
      settings.contactTwistRadians,
      smoothstep(swingProgress * 2),
    );
  }
  if (swingProgress <= 0.78) {
    return interpolate(
      settings.contactTwistRadians,
      settings.followThroughTwistRadians,
      smoothstep((swingProgress - 0.5) / 0.28),
    );
  }
  return interpolate(
    settings.followThroughTwistRadians,
    0,
    smoothstep((swingProgress - 0.78) / 0.22),
  );
}

function interpolate(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function smoothstep(value: number) {
  const clamped = clamp01(value);
  return clamped * clamped * (3 - 2 * clamped);
}

function shortestAngleDelta(from: number, to: number) {
  const fullTurn = Math.PI * 2;
  return ((to - from + Math.PI) % fullTurn + fullTurn) % fullTurn - Math.PI;
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, finiteOrZero(value)));
}

function finiteOrZero(value: number) {
  return Number.isFinite(value) ? value : 0;
}

function finiteOrDefault(value: number | undefined, fallback: number) {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}
