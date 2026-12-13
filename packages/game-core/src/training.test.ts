import { describe, expect, it } from "vitest";
import {
  applyAimRetention,
  calculateBallisticVelocity,
  calculateShotStaminaCost,
  calculateShotSpeed,
  calculateSmashPowerMultiplier,
  clampAimToOpponentHalf,
  clampToOwnSide,
  classifyHitTiming,
  findAssistedOpponentShot,
  findAssistedFarSideShot,
  findAssistedServiceShot,
  findNetImpactVelocity,
  movePlayer,
  normalizeMovement,
  predictBallLanding,
  stepPlayerActions,
} from "./training.js";

const bounds = {
  halfWidth: 4,
  halfLength: 12,
  sideRunoff: 1,
  baselineRunoff: 1,
  netClearance: 0.5,
};

const movementSettings = {
  walkSpeed: 4,
  sprintSpeed: 8,
  staminaMax: 100,
  sprintDrainPerSecond: 20,
  staminaRegenPerSecond: 10,
};
const actionSettings = {
  ...movementSettings,
  jumpStaminaCost: 10,
  diveStaminaCost: 20,
  diveDistanceMeters: 2.4,
  diveDurationSeconds: 0.4,
  diveRecoverySeconds: 0.5,
};
const groundedAction = { phase: "grounded" as const, elapsedSeconds: 0, diveDirection: { x: 0, z: -1 } };

describe("local training game core", () => {
  it("keeps assisted serves inside the selected diagonal service box", () => {
    const box = { minX: -5.5, maxX: 0, minZ: -6.4, maxZ: -0.7 };
    const shot = findAssistedServiceShot(
      { x: 2, y: 1.1, z: 9 },
      { x: 4, z: -10 },
      24,
      -9.81,
      0.914,
      0.12,
      70,
      0.08,
      box,
    );

    expect(shot).not.toBeNull();
    expect(shot?.target.x).toBeGreaterThanOrEqual(box.minX);
    expect(shot?.target.x).toBeLessThanOrEqual(box.maxX);
    expect(shot?.target.z).toBeGreaterThanOrEqual(box.minZ);
    expect(shot?.target.z).toBeLessThanOrEqual(box.maxZ);
    expect(shot?.velocity.z).toBeLessThan(0);
  });

  it("returns a far-side robot shot from deep court into the player's court", () => {
    const settings = {
      halfWidth: bounds.halfWidth,
      halfLength: bounds.halfLength,
      netClearance: bounds.netClearance,
      netHeight: 0.914,
      ballRadius: 0.12,
      landingMarginMeters: 0.25,
      elevationLimitDegrees: 70,
      netSafetyMarginMeters: 0.03,
      searchSteps: 40,
    };
    const start = { x: 1, y: 0.13, z: -7.5 };
    const shot = findAssistedFarSideShot(
      start,
      { x: 0.5, z: 10.5 },
      17,
      -9.81,
      0.75,
      settings,
    );

    expect(shot).not.toBeNull();
    expect(shot?.velocity.z).toBeGreaterThan(0);
    const landing = predictBallLanding(start, shot!.velocity, -9.81);
    expect(landing).not.toBeNull();
    expect(Math.abs(landing!.x)).toBeLessThanOrEqual(settings.halfWidth - settings.landingMarginMeters);
    expect(landing!.z).toBeGreaterThan(0);
    expect(landing!.z).toBeLessThanOrEqual(settings.halfLength - settings.landingMarginMeters);
  });

  it("finds a safe high-speed return from a shallow bounce near the service box", () => {
    const settings = {
        halfWidth: bounds.halfWidth,
        halfLength: bounds.halfLength,
        netClearance: bounds.netClearance,
        netHeight: 0.914,
        ballRadius: 0.12,
        landingMarginMeters: 0.25,
        elevationLimitDegrees: 70,
        netSafetyMarginMeters: 0.03,
        searchSteps: 40,
      };
    const shot = findAssistedFarSideShot(
      { x: 0, y: 1.8, z: -2.5 },
      { x: 0.5, z: 10.5 },
      32,
      -9.81,
      0.75,
      settings,
    );

    expect(shot).not.toBeNull();
    expect(shot?.velocity.z).toBeGreaterThan(0);
    const landing = predictBallLanding(
      { x: 0, y: 1.8, z: -2.5 },
      shot!.velocity,
      -9.81,
    );
    expect(landing).not.toBeNull();
    expect(Math.abs(landing!.x)).toBeLessThanOrEqual(settings.halfWidth - settings.landingMarginMeters);
    expect(landing!.z).toBeGreaterThan(0);
    expect(landing!.z).toBeLessThanOrEqual(settings.halfLength - settings.landingMarginMeters);
  });

  it("normalizes diagonal input so it does not move faster", () => {
    const direction = normalizeMovement({ x: 1, z: 1 });

    expect(Math.hypot(direction.x, direction.z)).toBeCloseTo(1);
  });

  it("treats non-finite movement input as neutral", () => {
    expect(normalizeMovement({ x: Number.NaN, z: 1 })).toEqual({ x: 0, z: 0 });
  });

  it("keeps the player inside their half, including the configured runoffs", () => {
    expect(clampToOwnSide({ x: 20, z: -4 }, bounds)).toEqual({ x: 5, z: 0.5 });
  });

  it("moves immediately and spends sprint stamina", () => {
    const result = movePlayer(
      { x: 0, z: 2 },
      { x: 0, z: -1, sprint: true },
      0.5,
      100,
      false,
      movementSettings,
      bounds,
    );

    expect(result.position).toEqual({ x: 0, z: 0.5 });
    expect(result.stamina).toBe(90);
    expect(result.sprinting).toBe(true);
  });

  it("starts a jump only when grounded and charges its provisional stamina cost", () => {
    const result = stepPlayerActions(
      { x: 0, z: 2 },
      groundedAction,
      {
        movement: { x: 0, z: 0, sprint: false },
        jumpPressed: true,
        divePressed: false,
        grounded: true,
      },
      1 / 120,
      50,
      false,
      actionSettings,
      bounds,
    );
    const airbornePress = stepPlayerActions(
      { x: 0, z: 2 },
      groundedAction,
      {
        movement: { x: 0, z: 0, sprint: false },
        jumpPressed: true,
        divePressed: false,
        grounded: false,
      },
      1 / 120,
      50,
      false,
      actionSettings,
      bounds,
    );

    expect(result.jumpStarted).toBe(true);
    expect(result.stamina).toBeLessThan(50 - 9.8);
    expect(airbornePress.jumpStarted).toBe(false);
  });

  it("dives in the chosen direction and locks movement until recovery ends", () => {
    const started = stepPlayerActions(
      { x: 0, z: 2 },
      groundedAction,
      {
        movement: { x: 1, z: 0, sprint: false },
        jumpPressed: false,
        divePressed: true,
        grounded: true,
      },
      0.1,
      50,
      false,
      actionSettings,
      bounds,
    );
    let position = started.position;
    let action = started.action;
    let stamina = started.stamina;
    for (let frame = 0; frame < 4; frame += 1) {
      const step = stepPlayerActions(
        position,
        action,
        {
          movement: { x: 1, z: 0, sprint: false },
          jumpPressed: false,
          divePressed: false,
          grounded: true,
        },
        0.1,
        stamina,
        false,
        actionSettings,
        bounds,
      );
      position = step.position;
      action = step.action;
      stamina = step.stamina;
    }
    const locked = stepPlayerActions(
      position,
      action,
      {
        movement: { x: 0, z: -1, sprint: false },
        jumpPressed: false,
        divePressed: false,
        grounded: true,
      },
      0.1,
      stamina,
      false,
      actionSettings,
      bounds,
    );

    expect(started.diveStarted).toBe(true);
    expect(started.stamina).toBe(30);
    expect(position.x).toBeCloseTo(2.4, 5);
    expect(action.phase).toBe("recovering");
    expect(locked.position).toEqual(position);
    expect(locked.action.phase).toBe("recovering");
  });

  it("does not spend stamina when sprint is held without movement", () => {
    const result = movePlayer(
      { x: 0, z: 2 },
      { x: 0, z: 0, sprint: true },
      0.5,
      50,
      false,
      movementSettings,
      bounds,
    );

    expect(result.stamina).toBe(55);
    expect(result.sprinting).toBe(false);
  });

  it("keeps aim in the opponent half", () => {
    expect(clampAimToOpponentHalf({ x: 20, z: 4 }, bounds, 0.25)).toEqual({ x: 3.75, z: -0.5 });
  });

  it("reduces aim precision toward court center for a lower-quality shot", () => {
    const target = { x: 3, z: -10 };
    const center = { x: 0, z: -6 };

    expect(applyAimRetention(target, center, 1)).toEqual(target);
    expect(applyAimRetention(target, center, 0.5)).toEqual({ x: 1.5, z: -8 });
  });

  it("classifies fixed timing windows and misses outside them", () => {
    const timing = {
      idealContactSeconds: 0.16,
      perfectWindowSeconds: 0.05,
      goodWindowSeconds: 0.15,
    };

    expect(classifyHitTiming(0.18, timing)).toBe("Perfect");
    expect(classifyHitTiming(0.28, timing)).toBe("Good");
    expect(classifyHitTiming(0.4, timing)).toBe("Miss");
  });

  it("applies rally acceleration and enforces the approved two-times speed cap", () => {
    const settings = {
      initialSpeed: 10,
      rallySpeedIncrement: 2,
      maxSpeedMultiplier: 2,
      minimumChargeMultiplier: 0.8,
      maximumChargeMultiplier: 1.2,
      goodHitPowerMultiplier: 0.75,
      minimumStaminaPowerMultiplier: 0.7,
    };

    const light = calculateShotSpeed(2, 0, "Perfect", 1, settings);
    const partial = calculateShotSpeed(2, 0.5, "Perfect", 1, settings);
    const full = calculateShotSpeed(2, 1, "Perfect", 1, settings);
    expect(light).toBeCloseTo(11.2);
    expect(partial).toBeCloseTo(14);
    expect(full).toBeCloseTo(16.8);
    expect(light).toBeLessThan(partial);
    expect(partial).toBeLessThan(full);
    expect(calculateShotSpeed(20, 1, "Perfect", 1, settings)).toBe(20);
    expect(calculateShotSpeed(20, 1, "Good", 1, settings)).toBe(20);
    expect(calculateShotSpeed(0, 1, "Perfect", 0, settings)).toBeCloseTo(8.4);
  });

  it("finds a trajectory that physically reaches the net below its top", () => {
    const start = { x: 0, y: 1, z: 5 };
    const velocity = findNetImpactVelocity(start, 1, 8, -9.81, 0.914, 0.034);

    expect(velocity).not.toBeNull();
    if (!velocity) return;

    const crossingSeconds = -start.z / velocity.z;
    const heightAtNet = start.y + velocity.y * crossingSeconds - 0.5 * 9.81 * crossingSeconds ** 2;
    expect(velocity.z).toBeLessThan(0);
    expect(heightAtNet).toBeGreaterThanOrEqual(0.034 + 0.12 - 0.00001);
    expect(heightAtNet).toBeLessThanOrEqual(0.914 - 0.034 - 0.08 + 0.00001);
  });

  it("raises smash power with charge and clamps it to the configured speed cap", () => {
    const tap = calculateSmashPowerMultiplier(0, 1.12, 1.55);
    const partial = calculateSmashPowerMultiplier(0.35, 1.12, 1.55);
    const full = calculateSmashPowerMultiplier(1, 1.12, 1.55);

    expect(tap).toBeCloseTo(1.12);
    expect(partial).toBeGreaterThan(tap);
    expect(full).toBeCloseTo(1.55);
    expect(calculateSmashPowerMultiplier(4, 1.12, 1.55)).toBe(full);
    expect(calculateSmashPowerMultiplier(Number.NaN, 1.12, 1.55)).toBe(tap);
  });

  it("charges the smash 40 percent of maximum stamina while regular shots keep their charge cost", () => {
    const settings = {
      staminaMax: 100,
      staminaCostPerFullCharge: 8,
      smashStaminaCostRatio: 0.4,
    };

    expect(calculateShotStaminaCost(1, true, settings)).toBe(40);
    expect(calculateShotStaminaCost(0.35, true, settings)).toBe(40);
    expect(calculateShotStaminaCost(0.5, false, settings)).toBe(4);
    expect(calculateShotStaminaCost(Number.NaN, false, settings)).toBe(0);
  });

  it("solves a lower-arc shot that reaches an aimed landing point", () => {
    const start = { x: 0, y: 1, z: 7 };
    const target = { x: 2, y: 0.034, z: -7 };
    const speed = 18;
    const gravityY = -9.81;
    const velocity = calculateBallisticVelocity(start, target, speed, gravityY);

    expect(velocity).not.toBeNull();
    if (!velocity) return;

    const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
    const flightSeconds = Math.hypot(target.x - start.x, target.z - start.z) / horizontalSpeed;
    const finalY = start.y + velocity.y * flightSeconds + 0.5 * gravityY * flightSeconds ** 2;

    expect(finalY).toBeCloseTo(target.y, 5);
    expect(Math.hypot(velocity.x, velocity.y, velocity.z)).toBeCloseTo(speed, 5);
  });

  it("returns null when the requested target is unreachable at the selected speed", () => {
    expect(
      calculateBallisticVelocity(
        { x: 0, y: 0, z: 0 },
        { x: 0, y: 100, z: 1 },
        1,
        -9.81,
      ),
    ).toBeNull();
  });

  it("assists a near-net aim toward the first landing point that clears the net", () => {
    const start = { x: 0, y: 1.1, z: 8.1 };
    const shot = findAssistedOpponentShot(
      start,
      { x: 0.4, z: -0.7 },
      16,
      -9.81,
      1,
      {
        halfWidth: 4.115,
        halfLength: 11.885,
        netClearance: 0.7,
        netHeight: 0.914,
        ballRadius: 0.034,
        landingMarginMeters: 0.65,
        elevationLimitDegrees: 70,
        netSafetyMarginMeters: 0.08,
        searchSteps: 64,
      },
    );

    expect(shot).not.toBeNull();
    if (!shot) return;

    const crossingSeconds = -start.z / shot.velocity.z;
    const heightAtNet =
      start.y + shot.velocity.y * crossingSeconds + 0.5 * -9.81 * crossingSeconds ** 2;
    expect(shot.target.z).toBeLessThan(-0.7);
    expect(Math.abs(shot.target.x)).toBeLessThanOrEqual(4.115 - 0.65);
    expect(heightAtNet).toBeGreaterThanOrEqual(0.914 + 0.034 + 0.08);
    expect(Math.hypot(shot.velocity.x, shot.velocity.y, shot.velocity.z)).toBeCloseTo(16, 5);
  });

  it("finds a safe deeper landing for a full-speed smash when the short aim cannot clear the net", () => {
    const start = { x: 0, y: 0.988, z: 7.67 };
    const speed = 32;
    const settings = {
      halfWidth: 4.115,
      halfLength: 11.885,
      netClearance: 0.7,
      netHeight: 0.914,
      ballRadius: 0.034,
      landingMarginMeters: 0.65,
      elevationLimitDegrees: 70,
      netSafetyMarginMeters: 0.03,
      searchSteps: 64,
    };
    const shot = findAssistedOpponentShot(
      start,
      { x: 0, z: -1 },
      speed,
      -9.81,
      1,
      settings,
    );

    expect(shot).not.toBeNull();
    if (!shot) return;

    const safeCenterZ = -(settings.netClearance + settings.halfLength) / 2;
    const crossingSeconds = -start.z / shot.velocity.z;
    const heightAtNet =
      start.y + shot.velocity.y * crossingSeconds + 0.5 * -9.81 * crossingSeconds ** 2;
    expect(shot.target.z).toBeLessThan(safeCenterZ);
    expect(shot.target.z).toBeGreaterThanOrEqual(-settings.halfLength + settings.landingMarginMeters);
    expect(Math.abs(shot.target.x)).toBeLessThanOrEqual(settings.halfWidth - settings.landingMarginMeters);
    expect(heightAtNet).toBeGreaterThanOrEqual(
      settings.netHeight + settings.ballRadius + settings.netSafetyMarginMeters,
    );
    expect(Math.hypot(shot.velocity.x, shot.velocity.y, shot.velocity.z)).toBeCloseTo(speed, 5);
  });

  it("predicts the next descending ground contact, including after a bounce", () => {
    const airborne = predictBallLanding({ x: 1, y: 2, z: 3 }, { x: 2, y: 0, z: 4 }, -9.81);
    const bouncing = predictBallLanding({ x: 0, y: 0.1, z: 0 }, { x: 1, y: 3, z: 2 }, -9.81);

    expect(airborne).not.toBeNull();
    expect(airborne?.timeSeconds).toBeCloseTo(Math.sqrt(4 / 9.81), 5);
    expect(airborne?.x).toBeGreaterThan(1);
    expect(airborne?.z).toBeGreaterThan(3);
    expect(bouncing?.timeSeconds).toBeGreaterThan(0.3);
    expect(bouncing?.x).toBeCloseTo(bouncing?.timeSeconds ?? 0, 5);
    expect(predictBallLanding({ x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }, 0)).toBeNull();
  });
});
