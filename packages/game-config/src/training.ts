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
  };
  ball: {
    radius: number;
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
    sensorHalfExtents: { x: number; y: number; z: number };
    swingDurationSeconds: number;
    idealContactSeconds: number;
    perfectWindowSeconds: number;
    goodWindowSeconds: number;
  };
  shot: {
    maxChargeSeconds: number;
    minimumChargeMultiplier: number;
    maximumChargeMultiplier: number;
    goodHitPowerMultiplier: number;
    minimumStaminaPowerMultiplier: number;
    staminaCostPerFullCharge: number;
    goodAimRetention: number;
    smashSpeedMultiplier: number;
    aimAssistOffsetMeters: number;
    elevationLimitDegrees: number;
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
    singlesWidth: 8.23,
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
  },
  ball: {
    radius: 0.034,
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
    sensorHalfExtents: { x: 0.36, y: 0.34, z: 0.2 },
    swingDurationSeconds: 0.32,
    idealContactSeconds: 0.16,
    perfectWindowSeconds: 0.07,
    goodWindowSeconds: 0.16,
  },
  shot: {
    maxChargeSeconds: 0.7,
    minimumChargeMultiplier: 0.85,
    maximumChargeMultiplier: 1.2,
    goodHitPowerMultiplier: 0.82,
    minimumStaminaPowerMultiplier: 0.72,
    staminaCostPerFullCharge: 8,
    goodAimRetention: 0.72,
    smashSpeedMultiplier: 1.15,
    aimAssistOffsetMeters: 0.65,
    elevationLimitDegrees: 70,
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
