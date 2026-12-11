import { afterEach, describe, expect, it } from "vitest";
import { createPhysicsWorld, PHYSICS_STEP_SECONDS } from "./index.js";
import { loadRapier } from "./rapier.js";

const worlds: Awaited<ReturnType<typeof createPhysicsWorld>>[] = [];

afterEach(() => {
  for (const world of worlds.splice(0)) {
    world.free();
  }
});

describe("Rapier physics foundation", () => {
  it("uses the approved fixed physics step", async () => {
    const world = await createPhysicsWorld({ x: 0, y: 0, z: 0 });
    worlds.push(world);

    expect(world.timestep).toBeCloseTo(PHYSICS_STEP_SECONDS, 8);
  });

  it("initializes Rapier before the first physics step", async () => {
    const world = await createPhysicsWorld({ x: 0, y: 0, z: 0 });
    worlds.push(world);

    expect(() => world.step()).not.toThrow();
  });

  it("rejects non-finite gravity instead of creating an invalid world", async () => {
    await expect(
      createPhysicsWorld({ x: 0, y: Number.NaN, z: 0 }),
    ).rejects.toThrow("A gravidade deve conter somente valores finitos.");
  });

  it("prevents a fast body from tunneling through a kinematic collider with CCD", async () => {
    const rapier = await loadRapier();
    const world = await createPhysicsWorld({ x: 0, y: 0, z: 0 });
    worlds.push(world);

    // Test-only geometry and velocity; these are not game tuning values.
    const obstacle = world.createRigidBody(
      rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0, 0),
    );
    world.createCollider(rapier.ColliderDesc.cuboid(0.05, 2, 2), obstacle);

    const fastBody = world.createRigidBody(
      rapier.RigidBodyDesc.dynamic()
        .setTranslation(-1, 0, 0)
        .setLinvel(240, 0, 0)
        .setCcdEnabled(true),
    );
    world.createCollider(rapier.ColliderDesc.ball(0.1), fastBody);

    world.step();

    expect(fastBody.translation().x).toBeLessThan(0);
  });
});
