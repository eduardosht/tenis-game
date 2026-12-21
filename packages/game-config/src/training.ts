type RacketKeyframe = {
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
};

export type TrainingConfig = {
  prototypeOnly: true;
  countdownSeconds: number;
  physics: {
    fixedStepSeconds: number;
    maxCatchUpSteps: number;
    gravity: { x: number; y: number; z: number };
  };
  court: {
    singlesWidth: number;
    length: number;
    serviceLineDistance: number;
    netHeight: number;
    sideRunoff: number;
    baselineRunoff: number;
    netClearance: number;
  };
  player: {
    start: { x: number; z: number };
    walkSpeed: number;
    sprintSpeed: number;
    staminaMax: number;
    sprintDrainPerSecond: number;
    staminaRegenPerSecond: number;
    collider: { halfHeight: number; radius: number; centerHeight: number };
    jump: { initialVerticalSpeed: number; staminaCost: number };
    dive: {
      distanceMeters: number;
      durationSeconds: number;
      recoverySeconds: number;
      staminaCost: number;
      maxContactHeightMeters: number;
      maxRacketReachMeters: number;
      shotChargeRatio: number;
    };
    animation: {
      walkCadenceHz: number;
      sprintCadenceHz: number;
      legSwingRadians: number;
      sideStepSwingRadians: number;
      sideStepBodySwayRadians: number;
      sideStepArmSwingRadians: number;
      kneeBendRadians: number;
      elbowBendRadians: number;
      headingTurnRadiansPerSecond: number;
      jumpLegFoldRadians: number;
      diveLegFoldRadians: number;
      bodyBounceMeters: number;
      forwardLeanRadians: number;
      lateralLeanRadians: number;
      chargeTwistRadians: number;
      contactTwistRadians: number;
      followThroughTwistRadians: number;
      swingLeanRadians: number;
      smashBodyLiftMeters: number;
      smashPreparationLeanRadians: number;
      weightShiftMeters: number;
      readyStanceYawRadians: number;
      diveArmReachRadians: number;
    };
  };
  ball: {
    radius: number;
    visualRadius: number;
    trailLifetimeSeconds: number;
    trailSampleIntervalSeconds: number;
    trailWidthMeters: number;
    initialSpeed: number;
    rallySpeedIncrement: number;
    maxSpeedMultiplier: number;
    restitution: number;
    maxFlightSeconds: number;
    launcher: {
      speed: number;
      minSpeed: number;
      maxSpeed: number;
      intervalSeconds: number;
      spawn: { x: number; y: number; z: number };
      target: { x: number; y: number; z: number };
    };
  };
  racket: {
    modelScale: number;
    sensorHalfExtents: { x: number; y: number; z: number };
    contactReach: {
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
      minZ: number;
      maxZ: number;
    };
    swingDurationSeconds: number;
    idealContactSeconds: number;
    perfectWindowSeconds: number;
    goodWindowSeconds: number;
    animation: {
      rest: RacketKeyframe;
      backswing: RacketKeyframe;
      contact: RacketKeyframe;
      followThrough: RacketKeyframe;
      dive: {
        ready: RacketKeyframe;
        contact: RacketKeyframe;
        followThrough: RacketKeyframe;
      };
      smashLiftMeters: number;
      smashRotation: { x: number; y: number; z: number };
    };
  };
  shot: {
    maxChargeSeconds: number;
    minimumChargeMultiplier: number;
    maximumChargeMultiplier: number;
    goodHitPowerMultiplier: number;
    minimumStaminaPowerMultiplier: number;
    staminaCostPerFullCharge: number;
    smashStaminaCostRatio: number;
    goodAimRetention: number;
    smashMinimumSpeedMultiplier: number;
    smashSpeedMultiplier: number;
    aimAssistOffsetMeters: number;
    elevationLimitDegrees: number;
    netSafetyMarginMeters: number;
    aimSearchSteps: number;
  };
};

// These values enable a local playtest only. They are not approved game balance.
export const trainingDefaults: TrainingConfig = {
  prototypeOnly: true,
  countdownSeconds: 3,
  physics: {
    fixedStepSeconds: 1 / 120,
    maxCatchUpSteps: 8,
    gravity: { x: 0, y: -9.81, z: 0 },
  },
  court: {
    singlesWidth: 11,
    length: 23.77,
    serviceLineDistance: 6.4,
    netHeight: 0.914,
    sideRunoff: 1.2,
    baselineRunoff: 1.5,
    netClearance: 0.7,
  },
  player: {
    start: { x: 0, z: 9.4 },
    walkSpeed: 4.6,
    sprintSpeed: 7.2,
    staminaMax: 100,
    sprintDrainPerSecond: 20,
    staminaRegenPerSecond: 15,
    collider: { halfHeight: 0.34, radius: 0.42, centerHeight: 0.76 },
    jump: { initialVerticalSpeed: 5.2, staminaCost: 12 },
    dive: {
      distanceMeters: 2.4,
      durationSeconds: 0.42,
      recoverySeconds: 0.45,
      staminaCost: 20,
      maxContactHeightMeters: 0.66,
      maxRacketReachMeters: 1.55,
      shotChargeRatio: 0.65,
    },
    animation: {
      walkCadenceHz: 1.8,
      sprintCadenceHz: 2.5,
      legSwingRadians: 0.52,
      sideStepSwingRadians: 0.34,
      sideStepBodySwayRadians: 0.035,
      sideStepArmSwingRadians: 0.12,
      kneeBendRadians: 0.62,
      elbowBendRadians: 0.52,
      headingTurnRadiansPerSecond: 8.5,
      jumpLegFoldRadians: 0.38,
      diveLegFoldRadians: 0.16,
      bodyBounceMeters: 0.035,
      forwardLeanRadians: 0.12,
      lateralLeanRadians: 0.1,
      chargeTwistRadians: 0.16,
      contactTwistRadians: 0.11,
      followThroughTwistRadians: 0.24,
      swingLeanRadians: 0.1,
      smashBodyLiftMeters: 0.18,
      smashPreparationLeanRadians: 0.2,
      weightShiftMeters: 0.055,
      readyStanceYawRadians: -0.48,
      diveArmReachRadians: 1.05,
    },
  },
  ball: {
    radius: 0.034,
    visualRadius: 0.07,
    trailLifetimeSeconds: 0.28,
    trailSampleIntervalSeconds: 0.018,
    trailWidthMeters: 0.065,
    initialSpeed: 16,
    rallySpeedIncrement: 0.8,
    maxSpeedMultiplier: 2,
    restitution: 0.72,
    maxFlightSeconds: 5,
    launcher: {
      speed: 16,
      // Keep every slider stop high enough to reach the configured launch target.
      minSpeed: 12.5,
      maxSpeed: 20,
      intervalSeconds: 2.5,
      spawn: { x: 0, y: 2.5, z: -9.5 },
      target: { x: 0, y: 0.85, z: 8 },
    },
  },
  racket: {
    modelScale: 0.9,
    sensorHalfExtents: { x: 0.34, y: 0.32, z: 0.19 },
    // Reach limits let the same provisional racket pose adapt to high and wide balls.
    contactReach: { minX: -0.9, maxX: 0.95, minY: 0.45, maxY: 2.15, minZ: -2.1, maxZ: -0.35 },
    swingDurationSeconds: 0.32,
    idealContactSeconds: 0.16,
    perfectWindowSeconds: 0.07,
    goodWindowSeconds: 0.16,
    animation: {
      // Pose offsets are measured relative to the player's center and remain provisional.
      rest: {
        position: { x: 0.42, y: 0.96, z: -0.48 },
        rotation: { x: 0, y: 0, z: 0 },
      },
      backswing: {
        position: { x: 0.4, y: 0.08, z: 0.18 },
        rotation: { x: -0.08, y: -0.12, z: -0.62 },
      },
      contact: {
        position: { x: -0.72, y: 0.4, z: -0.82 },
        rotation: { x: -0.56, y: 0.34, z: 0.72 },
      },
      followThrough: {
        position: { x: -0.15, y: 0.26, z: 0.05 },
        rotation: { x: 0.32, y: -0.1, z: 0.9 },
      },
      dive: {
        ready: {
          position: { x: 0.5, y: 0.78, z: -0.28 },
          rotation: { x: -0.18, y: 0.18, z: -0.42 },
        },
        contact: {
          position: { x: 0.68, y: 0.82, z: -1.18 },
          rotation: { x: -0.28, y: 0.12, z: 0.62 },
        },
        followThrough: {
          position: { x: -0.2, y: 0.74, z: -1.28 },
          rotation: { x: 0.12, y: -0.08, z: 0.52 },
        },
      },
      smashLiftMeters: 0.66,
      smashRotation: { x: 0.22, y: 0.08, z: 0.12 },
    },
  },
  shot: {
    maxChargeSeconds: 0.7,
    minimumChargeMultiplier: 0.85,
    maximumChargeMultiplier: 1.2,
    goodHitPowerMultiplier: 0.82,
    minimumStaminaPowerMultiplier: 0.72,
    staminaCostPerFullCharge: 8,
    smashStaminaCostRatio: 0.4,
    goodAimRetention: 0.72,
    smashMinimumSpeedMultiplier: 1.12,
    smashSpeedMultiplier: 1.55,
    aimAssistOffsetMeters: 0.65,
    elevationLimitDegrees: 70,
    netSafetyMarginMeters: 0.03,
    aimSearchSteps: 64,
  },
};

export function withLauncherSpeed(speed: number): TrainingConfig {
  const { minSpeed, maxSpeed } = trainingDefaults.ball.launcher;
  if (!Number.isFinite(speed) || speed < minSpeed || speed > maxSpeed) {
    throw new RangeError(`Velocidade do lançador deve estar entre ${minSpeed} e ${maxSpeed}.`);
  }

  return {
    ...trainingDefaults,
    ball: {
      ...trainingDefaults.ball,
      launcher: { ...trainingDefaults.ball.launcher, speed },
    },
  };
}

// Local +Z points away from the net. Leave room for the shoes behind
// the painted line while the racket meets the ball in front of the feet.
export const serveStance = {
  z: trainingDefaults.court.length / 2 + 0.8,
  contact: { x: 0.45, y: 1.1, z: -0.95 },
} as const;

// Local coordinates, measured from the feet toward the net (-Z).
export const assistedReach = { minX: -1.55, maxX: 1.55, minY: 0.08, maxY: 2.4, minZ: -2.35, maxZ: 0.4 } as const;

export const abilityRules = {
  timeSlow: { staminaCostPercent: 80, cooldownMs: 20_000 },
  curveShot: { staminaCostPercent: 25, cooldownMs: 10_000 },
  recovery: { staminaCostPercent: 25, cooldownMs: 10_000 },
  flashDash: { staminaCostPercent: 50, cooldownMs: 10_000 },
  poisonShot: { staminaCostPercent: 50, cooldownMs: 10_000 },
} as const;
