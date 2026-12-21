import { describe, expect, it } from "vitest";
import {
  createOnlineStride,
  getOnlineAnimationMovement,
  getOnlineFacingYaw,
  smoothOnlineAnimationMovement,
} from "./online-player-animation.js";

describe("createOnlineStride", () => {
  it("uses rendered distance for both sides even at different frame rates", () => {
    function walk(local: boolean, fps: number) {
      const stride = createOnlineStride(local);
      const position = { x: 0, z: 0 };
      let step = stride(position, 1 / fps, false);
      expect(step.reset).toBe(true);
      for (let i = 1; i <= fps; i++) {
        position.z = (local ? -2 : 2) * i / fps;
        step = stride(position, 1 / fps, false);
      }
      expect(step.velocity.z).toBeCloseTo(-2, 3);
      expect(step.gaitPhase).toBeGreaterThan(0);
      return step.gaitPhase;
    }
    expect(walk(true, 30)).toBeCloseTo(walk(false, 60), 6);
  });

  it("eases remote stops and drops the previous support after a correction or pause", () => {
    const stride = createOnlineStride(false);
    const frame = (x: number, delta = 1 / 60) => stride({ x, z: 0 }, delta, true);
    frame(0);
    const moving = frame(-0.1);
    const stopping = frame(-0.1);
    expect(stopping.velocity.x).toBeGreaterThan(0);
    expect(stopping.velocity.x).toBeLessThan(moving.velocity.x);
    expect(stopping.gaitPhase).toBe(moving.gaitPhase);
    const idle = { reset: true, distance: 0, gaitPhase: 0, velocity: { x: 0, z: 0 } };
    expect(frame(2)).toMatchObject(idle);
    expect(frame(2.1).velocity.x).toBeLessThan(0);
    expect(frame(2.2, 0.5)).toMatchObject(idle);
    expect(frame(Number.NaN)).toMatchObject(idle);
    expect(frame(2.3)).toMatchObject(idle);
  });
});

describe("getOnlineAnimationMovement", () => {
  it("converts interpolated movement to a normalized direction and pace", () => {
    expect(getOnlineAnimationMovement(0, -3.6, 0.5, 7.2)).toEqual({ x: 0, z: -1 });
    expect(getOnlineAnimationMovement(1.8, 0, 0.5, 7.2)).toEqual({ x: 0.5, z: 0 });
  });

  it("bounds diagonal motion and treats invalid timing as stationary", () => {
    const diagonal = getOnlineAnimationMovement(5, 5, 1, 1);
    expect(Math.hypot(diagonal.x, diagonal.z)).toBeCloseTo(1);
    expect(getOnlineAnimationMovement(1, 1, 0, 5)).toEqual({ x: 0, z: 0 });
    expect(getOnlineAnimationMovement(Number.NaN, 1, 1, 5)).toEqual({ x: 0, z: 0 });
  });
});

describe("getOnlineFacingYaw", () => {
  it("faces both players toward the net from their own court side", () => {
    expect(getOnlineFacingYaw(true)).toBe(0);
    expect(getOnlineFacingYaw(false)).toBe(Math.PI);
  });
});

describe("smoothOnlineAnimationMovement", () => {
  it("smooths the remote avatar gait when its interpolated direction changes", () => {
    let movement = { x: 0, z: 0 };
    movement = smoothOnlineAnimationMovement(movement, { x: 0, z: -1 }, 1 / 60);
    expect(movement.z).toBeLessThan(0);
    expect(movement.z).toBeGreaterThan(-1);

    for (let frame = 0; frame < 30; frame += 1) {
      movement = smoothOnlineAnimationMovement(movement, { x: 0, z: -1 }, 1 / 60);
    }
    const beforeTurn = movement;
    movement = smoothOnlineAnimationMovement(movement, { x: 1, z: 0 }, 1 / 60);

    expect(movement.x).toBeGreaterThan(0);
    expect(movement.x).toBeLessThan(1);
    expect(movement.z).toBeGreaterThan(beforeTurn.z);
    expect(movement.z).toBeGreaterThan(-1);
  });

  it("eases the remote gait to rest instead of stopping the pose in one frame", () => {
    const movement = smoothOnlineAnimationMovement({ x: 0, z: -1 }, { x: 0, z: 0 }, 1 / 60);
    expect(movement.z).toBeLessThan(0);
    expect(movement.z).toBeGreaterThan(-1);
  });
});
