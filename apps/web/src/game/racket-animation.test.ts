import { describe, expect, it } from "vitest";
import { trainingDefaults } from "@tennis-duel/game-config";
import { calculateGuardedPose, calculatePracticeReturn, calculateRacketPose } from "./racket-animation.js";

const animation = trainingDefaults.racket.animation;

describe("provisional racket animation", () => {
  it("keeps a common ready pose and sweeps through either contact without stopping", () => {
    for (const strokeSide of ["backhand", "forehand"] as const) {
      const sign = strokeSide === "backhand" ? -1 : 1;
      const contactTarget = { x: sign * 0.73, y: 0.86, z: -1.2 };
      const stroke = { kind: "regular" as const, strokeSide, contactTarget, chargeRatio: 1 };
      const sample = (swingProgress: number) => calculateRacketPose(animation, { ...stroke, swingProgress });
      expect(sample(0)).toEqual(calculateRacketPose(animation, stroke));
      expect(sample(0).position.x * sign).toBeGreaterThan(0.5);
      expect(sample(0.5).position).toEqual(contactTarget);
      expect(sample(0.51).position.y).toBeGreaterThan(sample(0.49).position.y);
      expect(sample(1)).toEqual(animation.rest);
    }
  });
  it("raises into the trophy position and accelerates forward without a body loop", () => {
    const ready = calculateRacketPose(animation, { serveProgress: 0.42 });
    const contact = calculateRacketPose(animation, { serveProgress: 0.65 });
    const followThrough = calculateRacketPose(animation, { serveProgress: 0.83 });
    const recovery = calculateRacketPose(animation, { serveProgress: 1 });
    const justBeforeContact = calculateRacketPose(animation, { serveProgress: 0.649 });
    const justAfterContact = calculateRacketPose(animation, { serveProgress: 0.651 });
    const servePath = Array.from({ length: 101 }, (_, index) =>
      calculateRacketPose(animation, { serveProgress: index / 100 }),
    );

    expect(ready.position.y).toBeGreaterThan(animation.rest.position.y + 0.5);
    expect(ready.position.z).toBeGreaterThan(animation.rest.position.z);
    expect(contact.position.y).toBeGreaterThan(animation.rest.position.y + 0.4);
    expect(contact.rotation.z).toBeGreaterThan(ready.rotation.z);
    expect(followThrough.position.y).toBeLessThan(contact.position.y);
    expect(followThrough.rotation.z).toBeGreaterThan(contact.rotation.z);
    expect(recovery.position).toEqual(animation.rest.position);
    expect(Math.max(...servePath.map((pose) => pose.position.z))).toBeLessThan(0);
    expect(Math.hypot(
      justAfterContact.position.x - justBeforeContact.position.x,
      justAfterContact.position.y - justBeforeContact.position.y,
      justAfterContact.position.z - justBeforeContact.position.z,
    )).toBeLessThan(0.04);
  });

  it("starts at rest and moves into a backswing while charging", () => {
    const idle = calculateRacketPose(animation);
    const charged = calculateRacketPose(animation, { chargeRatio: 1 });

    expect(idle).toEqual(animation.rest);
    expect(charged.position.z).toBeGreaterThan(idle.position.z);
    expect(charged.rotation.z).toBeCloseTo(
      animation.rest.rotation.z + animation.backswing.rotation.z,
    );
  });

  it("keeps the charged pose at the start of a swing", () => {
    const charged = calculateRacketPose(animation, { chargeRatio: 0.7, kind: "smash" });
    const start = calculateRacketPose(animation, {
      chargeRatio: 0.7,
      swingProgress: 0,
      kind: "smash",
    });

    expect(start).toEqual(charged);
  });

  it("reaches contact halfway through and returns to rest at the end", () => {
    const charged = calculateRacketPose(animation, { chargeRatio: 1 });
    const contact = calculateRacketPose(animation, { chargeRatio: 1, swingProgress: 0.5 });
    const finished = calculateRacketPose(animation, { chargeRatio: 1, swingProgress: 1 });

    expect(contact.position.z).toBeLessThan(charged.position.z);
    expect(contact.position.z).toBeCloseTo(
      animation.rest.position.z + animation.contact.position.z,
    );
    expect(finished).toEqual(animation.rest);
  });

  it("raises the smash preparation then reaches the exact ball contact point", () => {
    const smashCharge = calculateRacketPose(animation, {
      chargeRatio: 0.65,
      kind: "smash",
    });
    const regularReady = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0,
      kind: "regular",
    });
    const smashReady = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0,
      kind: "smash",
    });
    const smashPeak = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0.25,
      kind: "smash",
    });
    const highTarget = { x: 0.72, y: 1.88, z: -1.45 };
    const smashContact = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0.5,
      kind: "smash",
      contactTarget: highTarget,
    });

    expect(smashCharge.position.y).toBeGreaterThan(animation.rest.position.y + 0.2);
    expect(smashCharge.position.y).toBeGreaterThan(
      calculateRacketPose(animation, { chargeRatio: 0.35, kind: "smash" }).position.y,
    );
    expect(smashCharge.position.y).toBeLessThan(smashReady.position.y);
    expect(smashReady.position.y - regularReady.position.y).toBeCloseTo(
      animation.smashLiftMeters,
    );
    expect(smashPeak.position.y).toBeGreaterThan(regularReady.position.y);
    expect(smashContact.position.x).toBeCloseTo(highTarget.x, 8);
    expect(smashContact.position.y).toBeCloseTo(highTarget.y, 8);
    expect(smashContact.position.z).toBeCloseTo(highTarget.z, 8);
  });

  it("drives the racket through a complete side-to-side and vertical follow-through", () => {
    const backswing = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0.12,
    });
    const contact = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0.5,
    });
    const followThrough = calculateRacketPose(animation, {
      chargeRatio: 1,
      swingProgress: 0.7,
    });

    expect(contact.position.x).toBeLessThan(backswing.position.x - 0.5);
    expect(followThrough.position.x).toBeGreaterThan(contact.position.x + 0.2);
    expect(contact.position.y).toBeGreaterThan(backswing.position.y + 0.2);
    expect(followThrough.position.y).toBeGreaterThan(contact.position.y - 0.2);
    expect(Math.abs(contact.rotation.y)).toBeGreaterThan(0.2);
  });

  it("moves laterally and reaches the predicted height at contact", () => {
    const highContact = { x: 0.88, y: 1.92, z: -1.68 };
    const contact = calculateRacketPose(animation, {
      swingProgress: 0.5,
      contactTarget: highContact,
    });
    const backswing = calculateRacketPose(animation, { swingProgress: 0.15 });
    const followThrough = calculateRacketPose(animation, {
      swingProgress: 0.7,
      contactTarget: highContact,
    });

    expect(contact.position.x).toBeCloseTo(highContact.x, 8);
    expect(contact.position.y).toBeCloseTo(highContact.y, 8);
    expect(contact.position.z).toBeCloseTo(highContact.z, 8);
    expect(contact.position.x).toBeGreaterThan(backswing.position.x);
    expect(contact.position.y).toBeGreaterThan(animation.rest.position.y + animation.contact.position.y);
    expect(followThrough.position.y).toBeGreaterThan(animation.rest.position.y);
  });

  it("clamps charge and swing progress to their supported range", () => {
    expect(calculateRacketPose(animation, { chargeRatio: 2 })).toEqual(
      calculateRacketPose(animation, { chargeRatio: 1 }),
    );
    expect(calculateRacketPose(animation, { swingProgress: -1 })).toEqual(animation.rest);
  });

  it("uses a low-reaching racket path for the automatic dive swing", () => {
    const ready = calculateRacketPose(animation, {
      kind: "dive",
      diveProgress: 0.25,
      swingProgress: 0,
    });
    const contact = calculateRacketPose(animation, {
      kind: "dive",
      diveProgress: 0.5,
      swingProgress: 0.5,
    });
    const followThrough = calculateRacketPose(animation, {
      kind: "dive",
      diveProgress: 0.8,
      swingProgress: 0.75,
    });

    expect(ready).toEqual(animation.dive.ready);
    expect(contact.position).toEqual(animation.dive.contact.position);
    expect(contact.rotation.x).toBeCloseTo(animation.dive.contact.rotation.x);
    expect(contact.rotation.y).toBeCloseTo(animation.dive.contact.rotation.y);
    expect(contact.rotation.z).toBeCloseTo(animation.dive.contact.rotation.z);
    expect(followThrough.position.x).toBeCloseTo(animation.dive.followThrough.position.x);
    expect(followThrough.position.y).toBeCloseTo(animation.dive.followThrough.position.y);
    expect(followThrough.position.z).toBeCloseTo(animation.dive.followThrough.position.z);
    expect(followThrough.rotation.x).toBeCloseTo(animation.dive.followThrough.rotation.x);
    expect(followThrough.rotation.y).toBeCloseTo(animation.dive.followThrough.rotation.y);
    expect(followThrough.rotation.z).toBeCloseTo(animation.dive.followThrough.rotation.z);
    expect(contact.position.y).toBeLessThan(animation.rest.position.y);
    expect(contact.position.z).toBeLessThan(animation.rest.position.z);
  });

  it("returns the racket from the extended dive pose while the player stands", () => {
    const prone = calculateRacketPose(animation, { kind: "dive", diveProgress: 1 });
    const recovering = calculateRacketPose(animation, { kind: "dive", diveProgress: 0.5 });
    const upright = calculateRacketPose(animation, { kind: "dive", diveProgress: 0 });

    expect(prone).toEqual(animation.dive.followThrough);
    expect(recovering.position.y).toBeGreaterThan(prone.position.y);
    expect(upright).toEqual(animation.rest);
  });
});

it("brings the practice racket back to guard smoothly from low and high returns", () => {
  const guard = calculateGuardedPose(animation, {});
  for (const height of [0.45, 1.12, 1.6, 2.15]) {
    expect(calculatePracticeReturn(animation, 0, height)).toEqual(guard);
    expect(calculatePracticeReturn(animation, 0.5, height).position.y).toBeCloseTo(height);
    expect(calculatePracticeReturn(animation, 1, height)).toEqual(guard);
    let previous = guard;
    for (let frame = 1; frame <= 60; frame++) {
      const pose = calculatePracticeReturn(animation, frame / 60, height);
      expect(pose.position.y).toBeGreaterThan(0.4);
      expect(Math.abs(pose.rotation.z)).toBeLessThan(1.2);
      expect(Math.abs(pose.rotation.z - previous.rotation.z)).toBeLessThan(0.16);
      previous = pose;
    }
  }
});
