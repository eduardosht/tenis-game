import { describe, expect, it } from "vitest";
import { Euler, Vector3 } from "three";
import { trainingDefaults as config } from "@tennis-duel/game-config";
import { calculateCharacterPose, type CharacterAnimationInput } from "./character-animation";
import { calculateGuardedPose } from "./racket-animation";
import { getRacketGripOffset } from "./racket-model";
import { GRIP_WRIST } from "./mascot-model";
import { createBeanPoseSolver, type Limb } from "./bean-pose";

const ready: CharacterAnimationInput = {
  elapsedSeconds: 0, movement: { x: 0, z: 0 }, sprinting: false,
  actionPhase: "grounded", jumpHeight: 0, diveProgress: 0, chargeRatio: 0,
};

function sample(height: number, phase = 0.5, overrides: Partial<CharacterAnimationInput> = {}, solve = createBeanPoseSolver()) {
  const input: CharacterAnimationInput = {
    ...ready, swingKind: "regular", swingSide: "forehand", swingProgress: phase,
    contactHeight: height, chargeRatio: 1, ...overrides,
  };
  const base = calculateCharacterPose(config.player.animation, input);
  const racket = calculateGuardedPose(config.racket.animation, {
    kind: input.swingKind, strokeSide: input.swingSide, swingProgress: input.swingProgress,
    chargeRatio: input.chargeRatio, contactTarget: { x: 0.54, y: height, z: -0.94 },
  });
  const before = structuredClone({ base, racket });
  const pose = solve(base, input, racket);
  expect({ base, racket }).toEqual(before);
  return { pose, racket, base };
}

function length({ start, joint, end }: Limb) {
  return start.distanceTo(joint) + joint.distanceTo(end);
}

describe("training Bean visual pose", () => {
  it("loads the forward knee and reaches a low forehand with less arm stretch", () => {
    const low = sample(0.5).pose;
    const middle = sample(1.1).pose;
    const high = sample(1.6).pose;
    const knee = low.rightLeg;
    const bend = knee.joint.clone().sub(knee.start).angleTo(knee.end.clone().sub(knee.joint));
    expect(low.rightKneeRotationX).toBeCloseTo(bend);
    expect(low.support).toBe("right");
    expect(low.rightKneeRotationX).toBeGreaterThan(low.leftKneeRotationX);
    expect(low.rightKneeRotationX).toBeGreaterThan(high.rightKneeRotationX);
    expect(low.rightLeg.end.z).toBeLessThan(low.leftLeg.end.z - 0.45);
    expect(low.rightLeg.joint.z).toBeLessThan(low.rightLeg.end.z);
    expect(low.bodyPosition.y).toBeLessThan(high.bodyPosition.y);
    expect(length(low.rightArm)).toBeLessThan(0.91);
    expect(Math.abs(length(low.rightArm) - length(middle.rightArm))).toBeLessThan(0.233);
    expect(length(middle.rightArm)).toBeLessThan(0.75);
  });

  it("keeps the planted shoe still throughout the transfer and returns to the guard", () => {
    const foot = sample(0.5).pose.rightLeg.end;
    for (const phase of [0.27, 0.4, 0.55, 0.65]) {
      expect(sample(0.5, phase).pose.rightLeg.end.distanceTo(foot)).toBeLessThan(0.001);
    }
    expect(sample(0.5, 1).pose.support).toBeNull();
    expect(sample(0.5, 0.5, { actionPhase: "jumping", jumpHeight: 0.4 }).pose.support).toBeNull();
    expect(sample(0.5, 0.5, { swingSide: "backhand" }).pose.support).toBeNull();
  });

  it("tracks the grip through the sweep without a discontinuity at full extension", () => {
    for (const height of [0.5, 1.1, 1.6]) {
      let previous: Vector3 | undefined;
      for (let i = 0; i <= 100; i++) {
        const { pose, racket } = sample(height, i / 100);
        const { x, y, z } = racket.rotation;
        const wrist = new Vector3().copy(getRacketGripOffset(config.racket.modelScale))
          .add(GRIP_WRIST).applyEuler(new Euler(x, y, z)).add(racket.position);
        expect(pose.rightArm.end.distanceTo(wrist)).toBeLessThan(0.001);
        if (previous) expect(pose.rightArm.joint.distanceTo(previous)).toBeLessThan(0.12);
        previous = pose.rightArm.joint;
      }
    }
  });
});

it("hides the open ends inside the shoulders and directs the shins into the collars", () => {
  for (const phase of [0, 0.27, 0.5, 0.75, 1]) {
    const { pose } = sample(0.5, phase);
    const torso = new Vector3().copy(pose.bodyPosition);
    torso.y += 0.88;
    for (const arm of [pose.leftArm, pose.rightArm]) {
      expect(arm.start.distanceTo(torso)).toBeLessThan(0.4);
    }
    for (const leg of [pose.leftLeg, pose.rightLeg]) {
      const ankle = leg.end.clone().sub(leg.shoe).applyQuaternion(leg.rotation.clone().invert());
      expect(ankle.z).toBeCloseTo(0.07, 2);
      expect(ankle.y).toBeGreaterThan(0.05);
      expect(leg.start.y).toBeGreaterThan(leg.end.y);
    }
  }
});

it("releases support immediately but blends the visual stance when the player starts moving", () => {
  for (const phase of [0, 0.5]) {
    const solve = createBeanPoseSolver();
    const held = sample(0.5, phase, { gaitPhase: 0 }, solve).pose;
    const shoe = held.rightLeg.shoe.clone();
    const hand = held.leftArm.end.clone();
    const moving = { movement: { x: 1, z: 0 }, gaitPhase: 0 };
    const next = sample(0.5, phase, { ...moving, elapsedSeconds: 1 / 60 }, solve).pose;
    expect(next.support).toBeNull();
    expect(next.rightLeg.shoe.distanceTo(shoe)).toBeLessThan(0.12);
    expect(next.leftArm.end.distanceTo(hand)).toBeLessThan(0.3);
    for (let i = 2; i <= 12; i++) {
      sample(0.5, phase, { ...moving, elapsedSeconds: i / 60 }, solve);
    }
    const settled = sample(0.5, phase, moving).pose;
    expect(next.rightLeg.shoe.distanceTo(settled.rightLeg.shoe)).toBeLessThan(0.001);
  }
});

it("keeps the low elbow in front of the belly, with space for the forearm", () => {
  const { pose } = sample(0.5);
  const center = new Vector3().copy(pose.bodyPosition);
  center.y += 0.88;
  expect(pose.rightArm.joint.distanceTo(center)).toBeGreaterThan(0.6);
});

it("attaches both thighs inside the moving torso on serve, smash and backhand", () => {
  for (const input of [
    { swingKind: undefined, serveProgress: 0.65 },
    { swingKind: "smash" as const },
    { swingSide: "backhand" as const, swingProgress: 0.25 },
    { actionPhase: "jumping" as const, jumpHeight: 0.5 },
  ]) {
    const { pose } = sample(0.5, 0, input);
    const center = new Vector3().copy(pose.bodyPosition);
    center.y += 0.88;
    // An inscribed sphere of radius 0.5 m contains the complete first ring.
    for (const leg of [pose.leftLeg, pose.rightLeg]) {
      expect(leg.start.distanceTo(center) + 0.123).toBeLessThan(0.5);
    }
  }
});
