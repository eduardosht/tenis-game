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
      player: {
        start: { x: 0, z: 9.4 },
        collider: { halfHeight: 0.34, radius: 0.42, centerHeight: 0.76 },
      },
      ball: {
        radius: 0.034,
        restitution: 0.72,
      },
      racket: { sensorHalfExtents: { x: 0.36, y: 0.34, z: 0.2 } },
    });

    try {
      physics.ballBody.setTranslation({ x: 0, y: 1, z: 0 }, true);
      physics.racketBody.setTranslation({ x: 0, y: 1, z: 0 }, true);
      physics.world.step();

      expect(physics.world.timestep).toBeCloseTo(1 / 120, 8);
      expect(
        physics.world.intersectionPair(physics.ballCollider, physics.racketCollider),
      ).toBe(true);

      const groundHeight = physics.playerBody.translation().y;
      physics.playerBody.applyImpulse(
        { x: 0, y: physics.playerBody.mass() * 5.2, z: 0 },
        true,
      );
      for (let frame = 0; frame < 30; frame += 1) physics.world.step();
      expect(physics.playerBody.translation().y).toBeGreaterThan(groundHeight + 0.5);

      for (let frame = 0; frame < 120; frame += 1) physics.world.step();
      expect(physics.playerBody.translation().y).toBeCloseTo(groundHeight, 1);
      expect(physics.playerBody.linvel().y).toBeCloseTo(0, 0);
    } finally {
      physics.dispose();
    }
  });

  it("absorbs a weak shot at the net and lets the ball fall", async () => {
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
      player: {
        start: { x: 0, z: 9.4 },
        collider: { halfHeight: 0.34, radius: 0.42, centerHeight: 0.76 },
      },
      ball: { radius: 0.034, restitution: 0.72 },
      racket: { sensorHalfExtents: { x: 0.36, y: 0.34, z: 0.2 } },
    });

    try {
      physics.ballBody.setTranslation({ x: 0, y: 0.55, z: 0.5 }, true);
      physics.ballBody.setLinvel({ x: 0, y: 0, z: -7.5 }, true);
      for (let frame = 0; frame < 36; frame += 1) physics.world.step();

      expect(Math.abs(physics.ballBody.translation().z)).toBeLessThan(0.15);
      expect(Math.abs(physics.ballBody.linvel().z)).toBeLessThan(0.1);
      expect(physics.ballBody.translation().y).toBeLessThan(0.55);
    } finally {
      physics.dispose();
    }
  });
});
