import { describe, expect, it } from "vitest";
import { getRobotRallyTarget, moveRobotTowardTarget } from "./robot-movement";

describe("training robot movement", () => {
  it("alternates the return side and depth to train footwork", () => {
    const first = getRobotRallyTarget(0, 5.5, 11.885);
    const second = getRobotRallyTarget(1, 5.5, 11.885);
    const third = getRobotRallyTarget(2, 5.5, 11.885);

    expect(first.x).toBeGreaterThan(0);
    expect(second.x).toBeLessThan(0);
    expect(first.z).not.toBe(second.z);
    expect(third.x).toBe(first.x);
    expect([first, second, third].every((target) => Math.abs(target.x) < 5.5 && target.z > 0 && target.z < 11.885)).toBe(true);
  });

  it("moves toward the predicted bounce without exceeding its speed", () => {
    const start = { x: 0, z: -11 };
    const next = moveRobotTowardTarget(start, { x: 2, z: -5 }, 8, 0.1);

    expect(Math.hypot(next.x - start.x, next.z - start.z)).toBeCloseTo(0.8);
    expect(next.z).toBeGreaterThan(start.z);
    expect(next.x).toBeGreaterThan(0);
  });

  it("stops at the bounce point when it can reach it", () => {
    expect(moveRobotTowardTarget(
      { x: 0, z: -6 },
      { x: 1, z: -5 },
      8,
      1,
    )).toEqual({ x: 1, z: -5 });
  });
});
