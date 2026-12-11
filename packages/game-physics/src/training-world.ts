import type { Collider, RigidBody, World } from "@dimforge/rapier3d-compat";
import { createPhysicsWorld, type PhysicsGravity } from "./index.js";
import { loadRapier } from "./rapier.js";

type RapierModule = Awaited<ReturnType<typeof loadRapier>>;

export type TrainingPhysicsSettings = Readonly<{
  gravity: PhysicsGravity;
  fixedStepSeconds: number;
  court: Readonly<{
    halfWidth: number;
    halfLength: number;
    sideRunoff: number;
    baselineRunoff: number;
    netHeight: number;
  }>;
  player: Readonly<{
    start: Readonly<{ x: number; z: number }>;
    collider: Readonly<{ halfHeight: number; radius: number; centerHeight: number }>;
  }>;
  ball: Readonly<{
    radius: number;
    restitution: number;
  }>;
  racket: Readonly<{
    sensorHalfExtents: Readonly<{ x: number; y: number; z: number }>;
  }>;
}>;

export type TrainingPhysicsWorld = Readonly<{
  rapier: RapierModule;
  world: World;
  playerBody: RigidBody;
  playerCollider: Collider;
  ballBody: RigidBody;
  ballCollider: Collider;
  racketBody: RigidBody;
  racketCollider: Collider;
  dispose: () => void;
}>;

/** Creates Rapier bodies and colliders for local training; dimensions are supplied by config. */
export async function createTrainingPhysicsWorld(
  settings: TrainingPhysicsSettings,
): Promise<TrainingPhysicsWorld> {
  const rapier = await loadRapier();
  const world = await createPhysicsWorld(settings.gravity, settings.fixedStepSeconds);

  const floor = world.createRigidBody(
    rapier.RigidBodyDesc.fixed().setTranslation(0, -0.125, 0),
  );
  world.createCollider(
    rapier.ColliderDesc.cuboid(
      settings.court.halfWidth + settings.court.sideRunoff,
      0.125,
      settings.court.halfLength + settings.court.baselineRunoff,
    )
      .setRestitution(settings.ball.restitution)
      .setFriction(0.6),
    floor,
  );

  const playerBody = world.createRigidBody(
    rapier.RigidBodyDesc.dynamic()
      .setTranslation(settings.player.start.x, 0, settings.player.start.z)
      .setCanSleep(false)
      .lockRotations()
      .setLinearDamping(0.5),
  );
  const playerCollider = world.createCollider(
    rapier.ColliderDesc.capsule(
      settings.player.collider.halfHeight,
      settings.player.collider.radius,
    )
      .setTranslation(0, settings.player.collider.centerHeight, 0)
      .setFriction(0.8)
      .setRestitution(0)
      .setRestitutionCombineRule(rapier.CoefficientCombineRule.Min),
    playerBody,
  );

  const net = world.createRigidBody(
    rapier.RigidBodyDesc.fixed().setTranslation(0, settings.court.netHeight / 2, 0),
  );
  world.createCollider(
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

  const racketBody = world.createRigidBody(
    rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -10, 0),
  );
  const racketCollider = world.createCollider(
    rapier.ColliderDesc.cuboid(
      settings.racket.sensorHalfExtents.x,
      settings.racket.sensorHalfExtents.y,
      settings.racket.sensorHalfExtents.z,
    ).setSensor(true),
    racketBody,
  );

  return {
    rapier,
    world,
    playerBody,
    playerCollider,
    ballBody,
    ballCollider,
    racketBody,
    racketCollider,
    dispose: () => world.free(),
  };
}
