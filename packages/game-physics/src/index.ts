import type { World } from "@dimforge/rapier3d";

export type PhysicsGravity = Readonly<{
  x: number;
  y: number;
  z: number;
}>;

export const PHYSICS_STEP_SECONDS = 1 / 120;

function assertFiniteGravity(gravity: PhysicsGravity): void {
  if (
    !Number.isFinite(gravity.x) ||
    !Number.isFinite(gravity.y) ||
    !Number.isFinite(gravity.z)
  ) {
    throw new RangeError("A gravidade deve conter somente valores finitos.");
  }
}

/** Creates a Rapier world with the approved fixed physics step. */
export async function createPhysicsWorld(
  gravity: PhysicsGravity,
): Promise<World> {
  assertFiniteGravity(gravity);

  const rapier = await import("@dimforge/rapier3d");
  const world = new rapier.World({ ...gravity });
  world.timestep = PHYSICS_STEP_SECONDS;

  return world;
}
