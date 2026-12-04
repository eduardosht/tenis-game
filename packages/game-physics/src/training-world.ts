import { createPhysicsWorld, type PhysicsGravity, type PhysicsWorld } from "./index.js";
import { loadRapier, type RapierModule } from "./rapier.js";

type Collider = ReturnType<PhysicsWorld["createCollider"]>;
type RigidBody = ReturnType<PhysicsWorld["createRigidBody"]>;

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
  world: PhysicsWorld;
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

  const net = world.createRigidBody(
    rapier.RigidBodyDesc.fixed().setTranslation(0, settings.court.netHeight / 2, 0),
  );
  world.createCollider(
    rapier.ColliderDesc.cuboid(
      settings.court.halfWidth + settings.court.sideRunoff,
      settings.court.netHeight / 2,
      0.04,
    ),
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
    ballBody,
    ballCollider,
    racketBody,
    racketCollider,
    dispose: () => world.free(),
  };
}
