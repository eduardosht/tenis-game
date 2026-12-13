import { describe, expect, it } from "vitest";
import { trainingDefaults } from "@tennis-duel/game-config";
import {
  advancePlayerHeading,
  calculateCharacterPose,
  calculatePlayerRootRotation,
  getMovementHeadingTarget,
} from "./character-animation.js";

const settings = trainingDefaults.player.animation;
const idleInput = {
  elapsedSeconds: 0,
  movement: { x: 0, z: 0 },
  sprinting: false,
  actionPhase: "grounded" as const,
  jumpHeight: 0,
  diveProgress: 0,
  chargeRatio: 0,
};

describe("provisional character animation", () => {
  it("loads the knees before driving upward and withdrawing the toss arm", () => {
    const sample = (serveProgress: number) => calculateCharacterPose(settings, { ...idleInput, serveProgress });
    expect(sample(0.44).leftKneeRotationX).toBeGreaterThan(sample(0.65).leftKneeRotationX);
    expect(sample(0.44).leftArmRotationX).toBeGreaterThan(sample(0.65).leftArmRotationX);
    expect(sample(0.65).bodyPosition.y).toBeGreaterThan(sample(0.44).bodyPosition.y);
    expect(sample(1)).toEqual(sample(0));
  });

  it("leans forward on both sides and bends deeper for low backhands", () => {
    const stroke = { ...idleInput, swingKind: "regular" as const, swingProgress: 0.5 };
    const low = calculateCharacterPose(settings, { ...stroke, swingSide: "backhand", contactHeight: 0.5 });
    const high = calculateCharacterPose(settings, { ...stroke, swingSide: "forehand", contactHeight: 1.6 });
    expect(low.bodyPosition.x).toBeLessThan(0);
    expect(high.bodyPosition.x).toBeGreaterThan(0);
    expect(low.bodyRotation.x).toBeLessThan(0);
    expect(low.rightKneeRotationX).toBeGreaterThan(high.rightKneeRotationX);
  });
  it("keeps the character still when idle", () => {
    const pose = calculateCharacterPose(settings, idleInput);

    expect(Math.hypot(pose.bodyPosition.x, pose.bodyPosition.y, pose.bodyPosition.z)).toBe(0);
    expect(pose.bodyRotation.x).toBeCloseTo(0);
    expect(pose.bodyRotation.y).toBeCloseTo(0);
    expect(pose.bodyRotation.z).toBeCloseTo(0);
    expect(pose.leftLegRotationX).toBeCloseTo(0);
    expect(pose.rightLegRotationX).toBeCloseTo(0);
    expect(pose.leftLegRotationZ).toBeCloseTo(0);
    expect(pose.rightLegRotationZ).toBeCloseTo(0);
    expect(pose.leftArmRotationX).toBeCloseTo(0);
    expect(pose.leftArmRotationZ).toBeCloseTo(0);
  });

  it("alternates the legs and leans in the direction of movement", () => {
    const pose = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: 0, z: -1 },
    });
    const backingUp = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: 0, z: 1 },
    });

    expect(pose.leftLegRotationX).toBeGreaterThan(0);
    expect(pose.rightLegRotationX).toBeLessThan(0);
    expect(pose.bodyRotation.x).toBeLessThan(0);
    expect(backingUp.leftLegRotationX).toBeCloseTo(-pose.leftLegRotationX);
    expect(backingUp.rightLegRotationX).toBeCloseTo(-pose.rightLegRotationX);
    expect(backingUp.bodyRotation.x).toBeGreaterThan(0);
  });

  it("shuffles sideways with its body forward and counterbalances the torso and free arm", () => {
    const right = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: 1, z: 0 },
    });
    const left = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: -1, z: 0 },
    });

    expect(right.leftLegRotationX).toBeCloseTo(0);
    expect(right.rightLegRotationX).toBeCloseTo(0);
    expect(right.leftKneeRotationX).toBeGreaterThan(0.05);
    expect(right.rightKneeRotationX).toBeGreaterThan(0.05);
    expect(right.leftLegRotationZ).toBeGreaterThan(0.2);
    expect(right.rightLegRotationZ).toBeLessThan(-0.2);
    expect(right.leftArmRotationZ).toBeLessThan(0);
    expect(right.bodyRotation.z).toBeLessThan(0);
    expect(left.leftLegRotationZ).toBeLessThan(-0.2);
    expect(left.rightLegRotationZ).toBeGreaterThan(0.2);
    expect(left.leftArmRotationZ).toBeGreaterThan(0);
    expect(left.bodyRotation.z).toBeGreaterThan(0);
  });

  it("keeps the player facing the court while shuffling left or right", () => {
    expect(getMovementHeadingTarget({ movement: { x: 1, z: 0 }, readyYawRadians: -0.48 }))
      .toBeCloseTo(-0.48);
    expect(getMovementHeadingTarget({ movement: { x: -1, z: 0 }, readyYawRadians: -0.48 }))
      .toBeCloseTo(-0.48);
    expect(getMovementHeadingTarget({ movement: { x: 0, z: -1 }, readyYawRadians: -0.48 }))
      .toBeCloseTo(0);
    expect(getMovementHeadingTarget({
      movement: { x: 0, z: 1 },
      readyYawRadians: -0.48,
      currentYawRadians: 0.22,
    })).toBeCloseTo(0.22);
    expect(getMovementHeadingTarget({
      movement: { x: -0.5, z: 1 },
      readyYawRadians: -0.48,
      currentYawRadians: 0.22,
    })).toBeCloseTo(0.22);
    expect(getMovementHeadingTarget({ movement: { x: 0, z: 0 }, readyYawRadians: -0.48 }))
      .toBeCloseTo(-0.48);
  });

  it("turns at a bounded speed without overshooting the movement heading", () => {
    const firstStep = advancePlayerHeading(0, Math.PI / 2, 0.05, 8);
    const secondStep = advancePlayerHeading(firstStep, Math.PI / 2, 1, 8);

    expect(firstStep).toBeCloseTo(0.4);
    expect(secondStep).toBeCloseTo(Math.PI / 2);
    expect(advancePlayerHeading(0, 0, 0.1, 8)).toBe(0);
  });

  it("does not play lateral footwork while moving forward or airborne", () => {
    const forward = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: 0, z: -1 },
    });
    const jumping = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: 1, z: 0 },
      actionPhase: "jumping",
      jumpHeight: 0.3,
    });

    expect(forward.leftLegRotationZ).toBeCloseTo(0);
    expect(forward.rightLegRotationZ).toBeCloseTo(0);
    expect(forward.leftArmRotationZ).toBeCloseTo(0);
    expect(jumping.leftLegRotationZ).toBeCloseTo(0);
    expect(jumping.rightLegRotationZ).toBeCloseTo(0);
    expect(jumping.leftArmRotationZ).toBeCloseTo(0);
  });

  it("keeps every character transform finite when a stale config omits lateral tuning", () => {
    const staleSettings = {
      ...settings,
      sideStepSwingRadians: undefined as unknown as number,
      sideStepBodySwayRadians: undefined as unknown as number,
      sideStepArmSwingRadians: undefined as unknown as number,
    };
    const pose = calculateCharacterPose(staleSettings, {
      ...idleInput,
      movement: { x: 1, z: 0 },
      elapsedSeconds: 0.12,
    });

    expect([
      ...Object.values(pose.bodyPosition),
      ...Object.values(pose.bodyRotation),
      pose.leftLegRotationX,
      pose.rightLegRotationX,
      pose.leftLegRotationZ,
      pose.rightLegRotationZ,
      pose.leftArmRotationX,
      pose.leftArmRotationZ,
    ].every(Number.isFinite)).toBe(true);
  });

  it("adds a faster leg cadence when sprinting", () => {
    const elapsedSeconds = 0.1;
    const walking = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds,
      movement: { x: 0, z: -1 },
    });
    const sprinting = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds,
      movement: { x: 0, z: -1 },
      sprinting: true,
    });

    expect(Math.abs(sprinting.leftLegRotationX)).toBeGreaterThan(
      Math.abs(walking.leftLegRotationX),
    );
  });

  it("transfers torso rotation and weight from preparation through follow-through", () => {
    const preparation = calculateCharacterPose(settings, {
      ...idleInput,
      chargeRatio: 1,
    });
    const contact = calculateCharacterPose(settings, {
      ...idleInput,
      chargeRatio: 1,
      swingProgress: 0.5,
    });
    const followThrough = calculateCharacterPose(settings, {
      ...idleInput,
      swingProgress: 0.68,
    });
    const recovered = calculateCharacterPose(settings, {
      ...idleInput,
      swingProgress: 1,
    });

    expect(preparation.bodyRotation.y).toBeLessThan(0);
    expect(contact.bodyRotation.y).toBeGreaterThan(0);
    expect(followThrough.bodyRotation.y).toBeGreaterThan(contact.bodyRotation.y);
    expect(contact.bodyPosition.x).toBeGreaterThan(0);
    expect(contact.bodyRotation.x).toBeLessThan(0);
    expect(recovered.bodyRotation.y).toBe(0);
  });

  it("lifts and leans the body during smash preparation before settling into contact", () => {
    const smashReady = calculateCharacterPose(settings, {
      ...idleInput,
      chargeRatio: 1,
      swingProgress: 0,
      swingKind: "smash",
    });
    const halfCharged = calculateCharacterPose(settings, {
      ...idleInput,
      chargeRatio: 0.5,
      swingKind: "smash",
    });
    const regularReady = calculateCharacterPose(settings, {
      ...idleInput,
      swingProgress: 0,
      swingKind: "regular",
    });
    const smashContact = calculateCharacterPose(settings, {
      ...idleInput,
      swingProgress: 0.5,
      swingKind: "smash",
    });
    const regularContact = calculateCharacterPose(settings, {
      ...idleInput,
      swingProgress: 0.5,
      swingKind: "regular",
    });

    expect(smashReady.bodyPosition.y).toBeGreaterThan(regularReady.bodyPosition.y);
    expect(halfCharged.bodyPosition.y).toBeGreaterThan(0);
    expect(halfCharged.bodyPosition.y).toBeLessThan(smashReady.bodyPosition.y);
    expect(smashReady.bodyRotation.x).toBeGreaterThan(regularReady.bodyRotation.x);
    expect(smashContact.bodyPosition.y).toBeCloseTo(regularContact.bodyPosition.y);
    expect(smashContact.bodyRotation.x).toBeCloseTo(regularContact.bodyRotation.x);
  });

  it("folds the legs in a jump without continuing the ground gait", () => {
    const pose = calculateCharacterPose(settings, {
      ...idleInput,
      elapsedSeconds: 0.12,
      movement: { x: 0, z: -1 },
      actionPhase: "jumping",
      jumpHeight: 0.6,
    });

    expect(pose.leftLegRotationX).toBeCloseTo(-settings.jumpLegFoldRadians);
    expect(pose.rightLegRotationX).toBeCloseTo(-settings.jumpLegFoldRadians);
  });

  it("keeps a side-on racket-ready stance and turns smoothly into a dive", () => {
    const readyStance = calculatePlayerRootRotation({
      stanceYawRadians: settings.readyStanceYawRadians,
      diveDirection: { x: 0, z: -1 },
      diveProgress: 0,
    });
    const midway = calculatePlayerRootRotation({
      stanceYawRadians: settings.readyStanceYawRadians,
      diveDirection: { x: 0, z: -1 },
      diveProgress: 0.5,
    });
    const prone = calculatePlayerRootRotation({
      stanceYawRadians: settings.readyStanceYawRadians,
      diveDirection: { x: 0, z: -1 },
      diveProgress: 1,
    });

    expect(readyStance.y).toBe(settings.readyStanceYawRadians);
    expect(readyStance.x).toBeCloseTo(0);
    expect(midway.x).toBeCloseTo(-Math.PI / 4);
    expect(prone.x).toBeCloseTo(-Math.PI / 2);
    expect(prone.y).toBeCloseTo(0);
  });

  it("keeps the player transform finite if a stale config omits the stance angle", () => {
    const rotation = calculatePlayerRootRotation({
      stanceYawRadians: Number.NaN,
      diveDirection: { x: Number.NaN, z: Number.NaN },
      diveProgress: Number.NaN,
    });

    expect(rotation.x).toBeCloseTo(0);
    expect(rotation.y).toBe(0);
    expect(rotation.z).toBe(0);
    expect(Object.values(rotation).every(Number.isFinite)).toBe(true);
  });

  it("reaches with the support arm and separates the legs while diving", () => {
    const pose = calculateCharacterPose(settings, {
      ...idleInput,
      actionPhase: "diving",
      diveProgress: 1,
    });

    expect(pose.leftArmRotationX).toBeLessThan(-settings.diveArmReachRadians + 0.001);
    expect(pose.leftLegRotationX).toBeGreaterThan(0);
    expect(pose.rightLegRotationX).toBeLessThan(0);
  });
});
