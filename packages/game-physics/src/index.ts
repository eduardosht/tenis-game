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
  timeStepSeconds = PHYSICS_STEP_SECONDS,
): Promise<World> {
  assertFiniteGravity(gravity);
  if (!Number.isFinite(timeStepSeconds) || timeStepSeconds <= 0) {
    throw new RangeError("O passo da física deve ser um número positivo e finito.");
  }

  const rapier = await import("@dimforge/rapier3d");
  const world = new rapier.World({ ...gravity });
  world.timestep = timeStepSeconds;

  return world;
}
