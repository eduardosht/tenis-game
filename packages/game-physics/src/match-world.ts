import type { Collider, RigidBody, World } from "@dimforge/rapier3d-compat";
import { createPhysicsWorld, type PhysicsGravity } from "./index.js";
import { loadRapier } from "./rapier.js";

type RapierModule = Awaited<ReturnType<typeof loadRapier>>;

export type MatchPhysicsSettings = Readonly<{
  gravity: PhysicsGravity;
  fixedStepSeconds: number;
  court: Readonly<{
    halfWidth: number;
    halfLength: number;
    sideRunoff: number;
    baselineRunoff: number;
    floorRunoff?: number;
    netHeight: number;
  }>;
  ball: Readonly<{ radius: number; restitution: number }>;
}>;

export type MatchPhysicsWorld = Readonly<{
  rapier: RapierModule;
  world: World;
  groundCollider: Collider;
  netCollider: Collider;
  ballBody: RigidBody;
  ballCollider: Collider;
  dispose: () => void;
}>;

/** Builds only the authoritative match colliders; no render or player bodies are allocated. */
export async function createMatchPhysicsWorld(
  settings: MatchPhysicsSettings,
): Promise<MatchPhysicsWorld> {
  const rapier = await loadRapier();
  const world = await createPhysicsWorld(settings.gravity, settings.fixedStepSeconds);

  // A legal first bounce can carry the ball well beyond the player runoff.
  // Extend only the original flat collider, keeping the net and play area unchanged.
  const floor = settings.court.floorRunoff ?? 0;
  const ground = world.createRigidBody(rapier.RigidBodyDesc.fixed().setTranslation(0, -0.125, 0));
  const groundCollider = world.createCollider(
    rapier.ColliderDesc.cuboid(
      settings.court.halfWidth + Math.max(settings.court.sideRunoff, floor),
      0.125,
      settings.court.halfLength + Math.max(settings.court.baselineRunoff, floor),
    )
      .setRestitution(settings.ball.restitution)
      .setFriction(0.6),
    ground,
  );

  const net = world.createRigidBody(
    rapier.RigidBodyDesc.fixed().setTranslation(0, settings.court.netHeight / 2, 0),
  );
  const netCollider = world.createCollider(
    rapier.ColliderDesc.cuboid(
      settings.court.halfWidth + settings.court.sideRunoff,
      settings.court.netHeight / 2,
      0.04,
    )
      .setRestitution(0)
      .setRestitutionCombineRule(rapier.CoefficientCombineRule.Min),
    net,
  );

  const ballBody = world.createRigidBody(
    rapier.RigidBodyDesc.dynamic()
      .setTranslation(0, -10, 0)
      .setCanSleep(false)
      .setCcdEnabled(true),
  );
  const ballCollider = world.createCollider(
    rapier.ColliderDesc.ball(settings.ball.radius)
      .setRestitution(settings.ball.restitution)
      .setFriction(0.35),
    ballBody,
  );

  return {
    rapier,
    world,
    groundCollider,
    netCollider,
    ballBody,
    ballCollider,
    dispose: () => world.free(),
  };
}
