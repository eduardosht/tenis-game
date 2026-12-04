import { describe, expect, it } from "vitest";
import { calculateBallisticVelocity } from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";

describe("training launcher setup", () => {
  it("can reach its fixed target at both ends of the speed control", () => {
    const launcher = trainingDefaults.ball.launcher;

    for (const speed of [launcher.minSpeed, launcher.maxSpeed]) {
      expect(
        calculateBallisticVelocity(
          launcher.spawn,
          launcher.target,
          speed,
          trainingDefaults.physics.gravity.y,
        ),
      ).not.toBeNull();
    }
  });
});
