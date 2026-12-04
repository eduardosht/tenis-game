import { describe, expect, it } from "vitest";
import { createTrainingPhysicsWorld } from "./training-world.js";

describe("local training physics world", () => {
  it("sets the approved fixed step and creates an overlapping racket sensor", async () => {
    const physics = await createTrainingPhysicsWorld({
      gravity: { x: 0, y: -9.81, z: 0 },
      fixedStepSeconds: 1 / 120,
      court: {
        halfWidth: 4.115,
        halfLength: 11.885,
        sideRunoff: 1.2,
        baselineRunoff: 1.5,
        netHeight: 0.914,
      },
      ball: {
        radius: 0.034,
        restitution: 0.72,
      },
      racket: { sensorHalfExtents: { x: 0.36, y: 0.34, z: 0.2 } },
    });

    try {
      physics.ballBody.setTranslation({ x: 0, y: 1, z: 0 }, true);
      physics.racketBody.setNextKinematicTranslation({ x: 0, y: 1, z: 0 });
      physics.world.step();

      expect(physics.world.timestep).toBe(1 / 120);
      expect(
        physics.world.intersectionPair(physics.ballCollider, physics.racketCollider),
      ).toBe(true);
    } finally {
      physics.dispose();
    }
  });
});
