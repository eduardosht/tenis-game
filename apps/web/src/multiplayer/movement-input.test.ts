import { describe, expect, it } from "vitest";
import { getMovementCommand } from "./movement-input";

describe("getMovementCommand", () => {
  it("maps WASD to player-local court coordinates", () => {
    const command = getMovementCommand(new Set(["w", "a", "shift"]));
    expect(command.sprint).toBe(true);
    expect(command.direction.x).toBeCloseTo(-Math.SQRT1_2);
    expect(command.direction.z).toBeCloseTo(-Math.SQRT1_2);
  });

  it("accepts arrow keys and produces no movement after release", () => {
    const diagonal = getMovementCommand(new Set(["arrowdown", "arrowright"])).direction;
    expect(diagonal.x).toBeCloseTo(Math.SQRT1_2);
    expect(diagonal.z).toBeCloseTo(Math.SQRT1_2);
    expect(getMovementCommand(new Set()).direction).toEqual({ x: 0, z: 0 });
  });
});
