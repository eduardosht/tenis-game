import { serveStance, trainingDefaults } from "@tennis-duel/game-config";
import { Euler, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { getRacketGripOffset } from "../game/racket-model";
import { calculateGuardedPose } from "../game/racket-animation";
import { createOnlineStroke, ONLINE_BALL_RADIUS } from "./online-stroke";

const origin = { x: 0, y: 0, z: 9.4 };
const ball = { active: true, x: -0.7, y: 0.6, z: 4.1, vx: 0, vy: -3, vz: 18, serverTick: 100 };
const sample = {
  type: "regular" as const, charge: 0.6, delta: 1 / 60, serveSide: "deuce",
  ball, rendered: undefined, start: 100, duration: 20, progress: 0, facing: 1, viewSign: 1, origin,
};

function activeStroke() {
  const update = createOnlineStroke();
  return (frame: Parameters<typeof update>[0]) => {
    const pose = update(frame);
    if (!pose) throw new Error("Expected an active stroke");
    return pose;
  };
}

describe("visual contact in a match", () => {
  it.each([[1, 1], [-1, 1], [1, -1], [-1, -1]])(
    "meets a low backhand at the rendered position for facing %i and camera %i", (facing, viewSign) => {
      const stroke = activeStroke();
      const sign = facing * viewSign;
      const incoming = { ...ball, vz: 18 * sign, z: 4.1 * sign, x: -0.7 * sign };
      const player = { ...sample, facing, viewSign, origin: { ...origin, z: 9.4 * facing } };
      stroke({ ...player, ball: incoming });
      const outgoing = { ...incoming, vz: -19 * sign, y: 0.28, z: 7.05 * sign, serverTick: 110 };
      const approach = stroke({ ...player, ball: outgoing, progress: 0.5,
        rendered: { x: -0.7 * facing, y: 0.18, z: 6.7 * facing } });
      expect(approach.progress).toBeLessThan(0.5);
      // Position in the scene includes predicted movement since the server sample.
      const moving = { ...player, origin: { x: -0.36 * facing, y: 0, z: 9.4 * facing } };
      const rendered = { x: -0.7 * facing, y: 0.28, z: 7.05 * facing };
      const next = { ...outgoing, x: -0.3 * sign, z: 6.45 * sign, y: 0.41, serverTick: 112 };
      const hit = stroke({ ...moving, ball: next, rendered, progress: 0.6 });
      expect(hit.progress).toBeCloseTo(0.5);
      const pose = calculateGuardedPose(trainingDefaults.racket.animation, {
        kind: "regular", strokeSide: "backhand", contactTarget: hit.target, trackBall: true, swingProgress: hit.progress,
      });
      expect(pose.position.x).toBeCloseTo(-0.34);
      expect(pose.position.y).toBeGreaterThan(0.35);
      const { x, y, z } = pose.rotation;
      const localBall = new Vector3(-0.34, 0.28, -2.35).sub(pose.position)
        .applyEuler(new Euler(-x, -y, -z, "ZYX")).divideScalar(trainingDefaults.racket.modelScale);
      // The string mesh is translated by -0.035 and its vertical ribbons sit at +0.061.
      expect(Math.abs(localBall.z - 0.026) * trainingDefaults.racket.modelScale).toBeLessThan(ONLINE_BALL_RADIUS);
      expect(Math.hypot(localBall.x / 0.242, localBall.y / 0.32)).toBeLessThan(1);
      const fixed = hit.target.clone();
      const finish = stroke({ ...player, ball: next, progress: 1, delta: 8 / 60 });
      expect(finish.progress).toBe(1);
      expect(finish.target).toEqual(fixed);
    },
  );

  it("avoids the parked ball and uses the first active sample for a serve", () => {
    const stroke = activeStroke();
    const parked = { ...ball, active: false, y: -10, vz: 0 };
    expect(stroke({ ...sample, ball: parked }).target.y).toBeGreaterThan(0);
    const launch = { ...ball, serverTick: 110, x: 2.75, y: 1.1, z: 8.85, vz: -16 };
    const hit = stroke({ ...sample, ball: launch, rendered: launch, progress: 0.5,
      origin: { ...origin, x: 2.15 } });
    expect(hit.progress).toBe(0.5);
    expect(hit.target.x).toBeCloseTo(0.6);
    expect(hit.target.y).toBeCloseTo(1.1);
    expect(Math.abs(hit.target.z + 0.55)).toBeLessThan(ONLINE_BALL_RADIUS);
  });

  it.each([["deuce", 1], ["ad", -1]] as const)("reserves contact for the delayed %s serve", (serveSide, sign) => {
    const stroke = activeStroke();
    const parked = { ...ball, active: false, y: -10, vz: 0, serverTick: 109 };
    const serve = { ...sample, serveSide, origin: { ...origin, x: 1.61 * sign }, ball: parked };
    const ready = stroke({ ...serve, progress: 0.7 });
    expect(ready.target.x).toBeCloseTo(1.14 * sign);
    expect(ready.target.z).toBeCloseTo(serveStance.contact.z);
    expect(ready.progress).toBeLessThan(0.5);
    const launch = { ...ball, x: 2.67 * sign, z: 8.58, y: 1.15, vz: -16, serverTick: 112 };
    const hit = stroke({ ...serve, progress: 0.6, ball: launch, rendered: launch });
    expect(hit.progress).toBe(0.5);
    expect(hit.target.x).toBeCloseTo(1.06 * sign);
    expect(hit.target.y).toBeCloseTo(1.15);
  });

  it("finishes a late backhand even when the reversal and swing removal arrive together", () => {
    const stroke = createOnlineStroke();
    const late = { ...sample, type: "backhand" as const, progress: 1,
      ball: { ...ball, z: 6.96, serverTick: 119 } };
    expect(stroke(late)?.progress).toBeLessThan(0.5);
    const cleared = { ...sample, type: "" as const, start: 0, charge: 0, progress: 1,
      ball: { ...ball, vz: -17, z: 6.78, serverTick: 122 }, rendered: { x: 0.46, y: 0.29, z: 6.74 } };
    expect(stroke(cleared)?.progress).toBeLessThan(0.5);
    const hit = stroke({ ...cleared, rendered: { x: 0.4, y: 0.35, z: 6.76 } });
    expect(hit).toMatchObject({ type: "backhand", charge: sample.charge, progress: 0.5 });
    expect(hit?.target.x).toBeCloseTo(0.4);
    expect(hit?.target.z).toBeCloseTo(-2.573);
    const contact = hit?.target.clone();
    const finish = stroke({ ...cleared, ball: { ...cleared.ball, z: 4.5 } });
    expect(finish?.progress).toBeGreaterThan(0.5);
    expect(finish?.progress).toBeLessThan(1);
    expect(finish?.target).toEqual(contact);
    expect(stroke({ ...cleared, delta: 8 / 60 })?.progress).toBe(1);
    expect(stroke(cleared)).toBeUndefined();
  });

  it("meets a receding ball at the edge of reach on the first frame", () => {
    const stroke = activeStroke();
    stroke(sample);
    const outgoing = { ...ball, serverTick: 113, vz: -17, z: 6.45 };
    const rendered = { x: 0.66, y: 0.44, z: 6.73 };
    const hit = stroke({ ...sample, ball: outgoing, progress: 0.75, rendered });
    expect(hit.progress).toBe(0.5);
    expect(hit.target.x).toBeCloseTo(rendered.x);
    expect(hit.target.z).toBeCloseTo(-2.579);
  });

  it("does not pull an unconfirmed backhand across the body toward a late ball", () => {
    const stroke = activeStroke();
    const late = { ...ball, serverTick: 118, x: 0.74, y: 0.43, z: 6.67 };
    const frame = { ...sample, type: "backhand" as const, ball: late, rendered: late, progress: 0.95 };
    const approach = stroke(frame);
    expect(approach.target.x).toBeLessThanOrEqual(0);
    expect(approach.progress).toBeLessThan(0.5);
    const miss = { ...frame, start: 0, type: "" as const, progress: 1, ball: { ...late, serverTick: 120 } };
    const end = stroke(miss).target.clone();
    const recovery = stroke({ ...miss, rendered: { x: 0.35, y: 0.22, z: 7.51 } });
    expect(recovery.target).toEqual(end);
    expect(recovery.progress).toBeGreaterThan(approach.progress);
  });

  it("releases a stale preparation and lets a new shot interrupt recovery", () => {
    const stroke = createOnlineStroke();
    expect(stroke(sample)?.progress).toBe(0);
    const stalled = { ...sample, progress: 1 };
    for (let i = 0; i < 45; i++) stroke(stalled);
    expect(stroke(stalled)).toBeUndefined();
    const launch = { ...ball, serverTick: 201, vz: -18, z: 8.85 };
    expect(stroke({ ...sample, start: 200, ball: launch, rendered: launch })?.progress).toBe(0.5);
    const next = { ...sample, start: 221, type: "smash" as const, ball: { ...ball, serverTick: 221 } };
    expect(stroke(next)).toMatchObject({ type: "smash", progress: 0 });
  });

  it("handles a reversal between samples, a skipped frame and a new swing after a miss", () => {
    const stroke = activeStroke();
    stroke(sample);
    const outgoing = { ...ball, serverTick: 111, vz: -18, z: 7.92 };
    const approach = stroke({ ...sample, ball: outgoing, progress: 0.55, rendered: { ...ball, z: 8.21 } });
    expect(approach.progress).toBeLessThan(0.5);
    const hit = stroke({ ...sample, ball: outgoing, progress: 0.65, rendered: outgoing });
    expect(hit.progress).toBe(0.5);
    const miss = { ...sample, start: 200, ball: { ...ball, serverTick: 200 } };
    expect(stroke(miss).progress).toBe(0);
    const endpoint = stroke({ ...miss, progress: 0.65 }).target.clone();
    const cleared = { ...miss, type: "" as const, start: 0, ball: { ...ball, serverTick: 220, z: 11 }, progress: 1 };
    expect(stroke(cleared).target).toEqual(endpoint);
    const finish = stroke({ ...cleared, delta: 10 / 60 });
    expect(finish.target).toEqual(endpoint);
    expect(finish.progress).toBe(1);
    expect(stroke({ ...sample, start: 300 }).progress).toBe(0);
  });
});

it("keeps the smash grip off the ground and leaves a high contact unchanged", () => {
  const settings = trainingDefaults.racket.animation;
  const state = { kind: "smash" as const, swingProgress: 0.5, chargeRatio: 0.7 };
  const high = { ...state, contactTarget: { x: 0.45, y: 1.8, z: -1.1 } };
  expect(calculateGuardedPose(settings, { ...high, trackBall: true })).toEqual(calculateGuardedPose(settings, high));
  const contactTarget = { x: 0.4, y: 0.39, z: -1.3 };
  for (let i = 0; i <= 60; i++) {
    const pose = calculateGuardedPose(settings, { ...state, trackBall: true, contactTarget, swingProgress: i / 60 });
    const { x, y, z } = pose.rotation;
    const grip = new Vector3().copy(getRacketGripOffset(trainingDefaults.racket.modelScale))
      .applyEuler(new Euler(x, y, z)).add(pose.position);
    expect(grip.y).toBeGreaterThan(0.14);
    if (i === 30) expect(new Vector3().copy(pose.position).distanceTo(contactTarget)).toBeLessThan(1e-6);
  }
});
