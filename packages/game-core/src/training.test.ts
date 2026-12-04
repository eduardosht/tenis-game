import { describe, expect, it } from "vitest";
import {
  applyAimRetention,
  calculateBallisticVelocity,
  calculateShotSpeed,
  clampAimToOpponentHalf,
  clampToOwnSide,
  classifyHitTiming,
  movePlayer,
  normalizeMovement,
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

describe("local training game core", () => {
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

    expect(calculateShotSpeed(2, 1, "Perfect", 1, settings)).toBeCloseTo(16.8);
    expect(calculateShotSpeed(20, 1, "Perfect", 1, settings)).toBe(20);
    expect(calculateShotSpeed(20, 1, "Good", 1, settings)).toBe(20);
    expect(calculateShotSpeed(0, 1, "Perfect", 0, settings)).toBeCloseTo(8.4);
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
});
