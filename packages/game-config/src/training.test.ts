import { describe, expect, it } from "vitest";
import { abilityRules, trainingDefaults, withLauncherSpeed } from "./training.js";

describe("provisional training configuration", () => {
  it("prices every power as a percentage of the shared stamina bar", () => {
    expect(abilityRules).toMatchObject({
      timeSlow: { staminaCostPercent: 80 },
      curveShot: { staminaCostPercent: 25 },
      recovery: { staminaCostPercent: 25 },
      flashDash: { staminaCostPercent: 50 },
      poisonShot: { staminaCostPercent: 50 },
    });
    expect(Object.values(abilityRules).every(({ staminaCostPercent }) =>
      staminaCostPercent >= 0 && staminaCostPercent <= 100)).toBe(true);
  });

  it("keeps prototype values marked as provisional and exposes only launcher speed", () => {
    const adjusted = withLauncherSpeed(18);

    expect(trainingDefaults.prototypeOnly).toBe(true);
    expect(adjusted.ball.launcher.speed).toBe(18);
    expect(adjusted.player).toEqual(trainingDefaults.player);
    expect(adjusted.physics).toEqual(trainingDefaults.physics);
  });

  it("keeps the physical ball collider independent from the larger visual ball", () => {
    expect(trainingDefaults.ball.radius).toBe(0.034);
    expect(trainingDefaults.ball.visualRadius).toBe(0.07);
    expect(trainingDefaults.ball.visualRadius).toBeGreaterThan(trainingDefaults.ball.radius);
    expect(withLauncherSpeed(18).ball.visualRadius).toBe(trainingDefaults.ball.visualRadius);
  });

  it("uses the wider provisional arcade training court", () => {
    expect(trainingDefaults.court.singlesWidth).toBe(11);
    expect(trainingDefaults.court.singlesWidth).toBeGreaterThan(8.23);
  });

  it("keeps the provisional racket reach suitable for wide and high contacts", () => {
    expect(trainingDefaults.racket.modelScale).toBeGreaterThan(0.85);
    expect(trainingDefaults.racket.modelScale).toBeLessThan(1);
    expect(trainingDefaults.racket.sensorHalfExtents.x).toBeCloseTo(0.34);
    expect(trainingDefaults.racket.sensorHalfExtents.y).toBeCloseTo(0.32);
    expect(trainingDefaults.racket.sensorHalfExtents.z).toBeCloseTo(0.19);
    expect(trainingDefaults.racket.contactReach.maxX).toBeGreaterThan(
      trainingDefaults.racket.contactReach.minX,
    );
    expect(trainingDefaults.racket.contactReach.maxY).toBeGreaterThan(2);
    expect(trainingDefaults.racket.animation.contact.position.x).toBeLessThan(0);
    expect(trainingDefaults.racket.animation.contact.position.y).toBeGreaterThan(0.1);
  });

  it("keeps the smash lift and power higher than the regular swing without raising the speed cap", () => {
    const { smashLiftMeters } = trainingDefaults.racket.animation;
    const { smashMinimumSpeedMultiplier, smashSpeedMultiplier } = trainingDefaults.shot;

    expect(smashLiftMeters).toBeGreaterThan(0.5);
    expect(smashMinimumSpeedMultiplier).toBeGreaterThan(1);
    expect(smashSpeedMultiplier).toBeGreaterThan(1.35);
    expect(smashSpeedMultiplier).toBeGreaterThan(smashMinimumSpeedMultiplier);
    expect(smashSpeedMultiplier).toBeLessThan(trainingDefaults.ball.maxSpeedMultiplier);
    expect(trainingDefaults.racket.animation.backswing.position.x).toBeGreaterThan(0.3);
    expect(trainingDefaults.racket.animation.contact.position.x).toBeLessThan(-0.5);
    expect(trainingDefaults.shot.smashStaminaCostRatio).toBe(0.4);
  });

  it("keeps a short editable ball trail with a tapered racket-ball sized width", () => {
    expect(trainingDefaults.ball.trailLifetimeSeconds).toBeGreaterThan(0.15);
    expect(trainingDefaults.ball.trailLifetimeSeconds).toBeLessThan(0.5);
    expect(trainingDefaults.ball.trailSampleIntervalSeconds).toBeGreaterThan(0);
    expect(trainingDefaults.ball.trailWidthMeters).toBeGreaterThan(trainingDefaults.ball.radius);
    expect(trainingDefaults.ball.trailWidthMeters).toBeLessThan(0.12);
  });

  it("keeps jump and dive controls editable and marked as provisional", () => {
    expect(trainingDefaults.prototypeOnly).toBe(true);
    expect(trainingDefaults.player.jump.staminaCost).toBeGreaterThan(0);
    expect(trainingDefaults.player.dive.distanceMeters).toBeGreaterThan(0);
    expect(trainingDefaults.player.dive.recoverySeconds).toBeGreaterThan(0);
    expect(trainingDefaults.player.dive.maxContactHeightMeters).toBeGreaterThan(0);
    expect(trainingDefaults.player.dive.maxRacketReachMeters).toBeGreaterThan(0);
    expect(trainingDefaults.player.dive.shotChargeRatio).toBeGreaterThan(0);
    expect(trainingDefaults.player.dive.shotChargeRatio).toBeLessThanOrEqual(1);
  });

  it("keeps provisional character animation settings centralized", () => {
    const { animation } = trainingDefaults.player;

    expect(animation.sprintCadenceHz).toBeGreaterThan(animation.walkCadenceHz);
    expect(animation.legSwingRadians).toBeGreaterThan(0);
    expect(animation.legSwingRadians).toBeLessThan(Math.PI / 2);
    expect(animation.sideStepSwingRadians).toBeGreaterThan(0);
    expect(animation.sideStepSwingRadians).toBeLessThan(Math.PI / 2);
    expect(animation.sideStepBodySwayRadians).toBeGreaterThan(0);
    expect(animation.sideStepArmSwingRadians).toBeGreaterThan(0);
    expect(animation.kneeBendRadians).toBeGreaterThan(0.2);
    expect(animation.elbowBendRadians).toBeGreaterThan(0.2);
    expect(animation.headingTurnRadiansPerSecond).toBeGreaterThan(1);
    expect(animation.followThroughTwistRadians).toBeGreaterThan(
      animation.contactTwistRadians,
    );
    expect(animation.weightShiftMeters).toBeGreaterThan(0);
    expect(animation.smashBodyLiftMeters).toBeGreaterThan(0);
    expect(animation.smashPreparationLeanRadians).toBeGreaterThan(0);
    expect(Math.abs(animation.readyStanceYawRadians)).toBeGreaterThan(0.2);
    expect(trainingDefaults.racket.animation.dive.contact.position.y).toBeGreaterThan(0.7);
    expect(trainingDefaults.racket.animation.dive.contact.position.z).toBeLessThan(-0.8);
  });

  it("rejects launcher speeds outside the configured range", () => {
    expect(() => withLauncherSpeed(Number.NaN)).toThrow(RangeError);
    expect(withLauncherSpeed(trainingDefaults.ball.launcher.minSpeed).ball.launcher.speed).toBe(12.5);
    expect(() => withLauncherSpeed(trainingDefaults.ball.launcher.minSpeed - 0.1)).toThrow(
      RangeError,
    );
    expect(() => withLauncherSpeed(trainingDefaults.ball.launcher.maxSpeed + 0.1)).toThrow(
      RangeError,
    );
  });
});
