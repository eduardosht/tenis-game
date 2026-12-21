import { assistedReach, serveStance } from "@tennis-duel/game-config";
import {
  createCurveFlight, curveVelocityX, flashReturn, type CurveFlight,
  predictBallLanding,
  findNetImpactVelocity,
  findAssistedServiceShot,
  findAssistedOpponentShot,
  type Vector2,
  type Vector3,
  type HitQuality,
} from "@tennis-duel/game-core";
import type { ServeSide } from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";
import { createMatchPhysicsWorld, type MatchPhysicsWorld } from "@tennis-duel/game-physics/match-world";
import type { MatchPlayerId } from "./lobby-session.js";
import { getSegmentAabbContactFraction } from "./swept-aabb-contact.js";

export const MATCH_PHYSICS_SUBSTEPS_PER_TICK = 2;

export type BallEvent = "waiting" | "flying" | "net" | "serve_fault" | "bounce" | "double_bounce" | "out";

export type MatchBallSnapshot = Readonly<{
  active: boolean;
  position: Vector3;
  velocity: Vector3;
  landing: Vector2 | null;
  lastHitter: MatchPlayerId | null;
  event: BallEvent;
  curved: boolean;
  poisoned: boolean;
}>;

export type BallLaunchResult =
  | { launched: true; velocity: Vector3 }
  | { launched: false; reason: "ball_out_of_reach" | "invalid_shot" | "unreachable" };

export type RacketContact = Readonly<{
  position: Vector3;
  frameFraction: number;
}>;

const court = trainingDefaults.court;
const ball = trainingDefaults.ball;
const physicsSettings = {
  gravity: trainingDefaults.physics.gravity,
  fixedStepSeconds: trainingDefaults.physics.fixedStepSeconds,
  court: {
    halfWidth: court.singlesWidth / 2,
    halfLength: court.length / 2,
    sideRunoff: court.sideRunoff,
    baselineRunoff: court.baselineRunoff,
    floorRunoff: ball.initialSpeed * ball.maxSpeedMultiplier * ball.maxFlightSeconds,
    netHeight: court.netHeight,
  },
  ball: { radius: ball.radius, restitution: ball.restitution },
};

const shotSettings = {
  halfWidth: court.singlesWidth / 2,
  halfLength: court.length / 2,
  netClearance: court.netClearance,
  netHeight: court.netHeight,
  ballRadius: ball.radius,
  landingMarginMeters: trainingDefaults.shot.aimAssistOffsetMeters,
  elevationLimitDegrees: trainingDefaults.shot.elevationLimitDegrees,
  netSafetyMarginMeters: trainingDefaults.shot.netSafetyMarginMeters,
  searchSteps: trainingDefaults.shot.aimSearchSteps,
};

/** Server-owned Rapier world and ball. Each server tick advances two 120 Hz physics steps. */
export class MatchBallSimulation {
  endsSwapped = false;
  private active = false;
  private lastHitter: MatchPlayerId | null = null;
  private event: BallEvent = "waiting";
  private successfulRallies = 0;
  private serveInFlight = false;
  private currentServeSide: ServeSide = "deuce";
  private groundWasContact = false;
  private hasBounced = false;
  private recentBallPath: Vector3[] = [];
  private landing: Vector2 | null = null;
  private curve: CurveFlight | null = null;
  private poisoned = false;

  private constructor(private readonly physics: MatchPhysicsWorld) {}

  static async create(): Promise<MatchBallSimulation> {
    return new MatchBallSimulation(await createMatchPhysicsWorld(physicsSettings));
  }

  resetPoint(): void {
    this.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.active = false;
    this.lastHitter = null;
    this.event = "waiting";
    this.landing = null;
    this.successfulRallies = 0;
    this.serveInFlight = false;
    this.groundWasContact = false;
    this.hasBounced = false;
    this.recentBallPath = [];
    this.curve = null;
    this.poisoned = false;
  }

  launch(
    playerId: MatchPlayerId,
    playerPosition: Vector2,
    aim: Vector2 = { x: 0, z: -court.length * 0.35 },
    speed = ball.initialSpeed,
    serveSide: ServeSide = "deuce",
    quality: Exclude<HitQuality, "Miss"> = "Good",
    chargeRatio?: number,
    modifiers: { curveDirection?: -1 | 0 | 1; poisoned?: boolean } = {},
    verticalOffset = 0,
  ): BallLaunchResult {
    if (!isFiniteVector2(playerPosition) || !isFiniteVector2(aim) || !Number.isFinite(speed) || speed <= 0 ||
      !Number.isFinite(verticalOffset) || verticalOffset < 0) {
      return { launched: false, reason: "invalid_shot" };
    }
    const isReturn = this.active;
    const contact = isReturn ? this.getRacketContact(playerId, playerPosition, verticalOffset) : null;
    if (isReturn && !contact) {
      return { launched: false, reason: "ball_out_of_reach" };
    }
    this.serveInFlight = !isReturn;
    if (!isReturn) this.currentServeSide = serveSide;

    const localPlayer = this.toPlayerLocal(playerId, playerPosition);
    const localBall = contact?.position ?? this.toPlayerLocal(playerId, this.physics.ballBody.translation());
    const localStart = this.active
      ? { x: localBall.x, y: Math.max(localBall.y, ball.radius + 0.25), z: localBall.z }
      : {
          x: serveSide === "deuce" ? court.singlesWidth / 4 : -court.singlesWidth / 4,
          y: serveStance.contact.y,
          z: localPlayer.z + serveStance.contact.z,
        };
    const assisted = isReturn
      ? findAssistedOpponentShot(
          localStart,
          aim,
          speed,
          trainingDefaults.physics.gravity.y,
          quality === "Perfect" ? 1 : trainingDefaults.shot.goodAimRetention,
          shotSettings,
          chargeRatio,
        )
      : findAssistedServiceShot(
          localStart,
          aim,
          speed,
          trainingDefaults.physics.gravity.y,
          court.netHeight,
          ball.radius,
          trainingDefaults.shot.elevationLimitDegrees,
          trainingDefaults.shot.netSafetyMarginMeters,
          // Rapier reports ground contact on a discrete substep. Reserve
          // one step of travel in the target only, not in the line ruling.
          getServiceBox(serveSide, speed * physicsSettings.fixedStepSeconds),
        );
    const velocityLocal = assisted?.velocity ?? findNetImpactVelocity(
      localStart,
      aim.x,
      speed,
      trainingDefaults.physics.gravity.y,
      court.netHeight,
      ball.radius,
    );
    if (!velocityLocal) return { launched: false, reason: "unreachable" };

    const velocity = this.toCanonicalVector(playerId, velocityLocal);
    this.physics.ballBody.setTranslation(this.toCanonicalVector(playerId, localStart), true);
    this.physics.ballBody.setLinvel(velocity, true);
    this.physics.ballBody.wakeUp();
    this.recentBallPath = [{ ...this.physics.ballBody.translation() }];
    this.active = true;
    this.successfulRallies = isReturn ? this.successfulRallies + 1 : 0;
    this.groundWasContact = false;
    this.hasBounced = false;
    this.lastHitter = playerId;
    this.curve = createCurveFlight(this.physics.ballBody.translation(), velocity,
      trainingDefaults.physics.gravity.y, ball.radius, (modifiers.curveDirection ?? 0) * ((playerId === "player1") !== this.endsSwapped ? 1 : -1));
    this.poisoned = modifiers.poisoned ?? false;
    this.beginFlight();
    return { launched: true, velocity };
  }

  private beginFlight(): void {
    this.event = "flying";
    // A curve returns to the original trajectory before impact. Its instantaneous
    // lateral speed mid-flight would give clients a moving, incorrect target.
    const body = this.physics.ballBody;
    this.landing = this.curve?.landing ?? predictBallLanding(
      body.translation(), body.linvel(), physicsSettings.gravity.y, ball.radius,
    );
  }

  canQueueDash(playerId: MatchPlayerId): boolean {
    return this.active && this.lastHitter !== playerId && inSinglesCourt(this.physics.ballBody.translation());
  }

  canDashNow(playerId: MatchPlayerId): boolean {
    return this.canQueueDash(playerId) && !this.serveInFlight &&
      this.toPlayerLocal(playerId, this.physics.ballBody.translation()).z >= court.netClearance;
  }

  dashReturn(playerId: MatchPlayerId): Vector2 | null {
    if (!this.canDashNow(playerId)) return null;
    const contact = this.toPlayerLocal(playerId, this.physics.ballBody.translation());
    const shot = flashReturn(contact, court.singlesWidth / 2, court.length / 2, trainingDefaults.physics.gravity.y, ball.radius);
    const start = this.toCanonicalVector(playerId, shot.start);
    this.physics.ballBody.setTranslation(start, true);
    this.physics.ballBody.setLinvel(this.toCanonicalVector(playerId, shot.velocity), true);
    this.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.recentBallPath = [start];
    this.lastHitter = playerId;
    this.successfulRallies++;
    this.hasBounced = false;
    this.groundWasContact = false;
    this.curve = null;
    this.poisoned = false;
    this.beginFlight();
    return { x: start.x, z: start.z };
  }

  step(ticks = 1, timeScale = 1): MatchBallSnapshot {
    if (!Number.isSafeInteger(ticks) || ticks < 0 || ticks > 8 || !Number.isFinite(timeScale) || timeScale <= 0 || timeScale > 1) {
      throw new RangeError("A quantidade de ticks deve ser um inteiro entre 0 e 8.");
    }
    if (!this.active) return this.getSnapshot();

    this.recentBallPath = [{ ...this.physics.ballBody.translation() }];
    const world = this.physics.world as typeof this.physics.world & { timestep: number };
    const originalTimeStep = world.timestep;
    try {
      world.timestep = originalTimeStep * timeScale;
      for (let tick = 0; tick < ticks && this.active; tick += 1) {
        for (let substep = 0; substep < MATCH_PHYSICS_SUBSTEPS_PER_TICK; substep += 1) {
          if (this.curve) {
            const body = this.physics.ballBody;
            const vx = curveVelocityX(this.curve, body.translation().x, world.timestep, court.singlesWidth / 2);
            body.setLinvel({ ...body.linvel(), x: vx }, true);
            if (this.curve.elapsed >= this.curve.landing.timeSeconds) this.curve = null;
          }
          this.physics.world.step();
          this.recentBallPath.push({ ...this.physics.ballBody.translation() });
          const contact = this.detectContactEvent();
          if (contact) {
            this.event = contact.event;
            this.landing = null;
          }
          if (contact?.terminal) {
            this.active = false;
            this.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
            break;
          }
        }
      }
    } finally {
      world.timestep = originalTimeStep;
    }
    return this.getSnapshot();
  }

  getSnapshot(): MatchBallSnapshot {
    const position = this.physics.ballBody.translation();
    const velocity = this.physics.ballBody.linvel();
    return {
      active: this.active,
      position: { x: position.x, y: position.y, z: position.z },
      velocity: { x: velocity.x, y: velocity.y, z: velocity.z },
      landing: this.landing,
      lastHitter: this.lastHitter,
      event: this.event,
      curved: this.active && this.curve !== null,
      poisoned: this.active && this.poisoned,
    };
  }

  getSuccessfulRallies(): number {
    return this.successfulRallies;
  }

  dispose(): void {
    this.physics.dispose();
  }

  isWithinRacketReach(playerId: MatchPlayerId, playerPosition: Vector2): boolean {
    return this.getRacketContact(playerId, playerPosition) !== null;
  }

  getRacketContact(playerId: MatchPlayerId, playerPosition: Vector2, verticalOffset = 0): RacketContact | null {
    if (!this.active || !isFiniteVector2(playerPosition) || !Number.isFinite(verticalOffset) || verticalOffset < 0) return null;
    const localPlayer = this.toPlayerLocal(playerId, playerPosition);
    const reach = assistedReach;
    const bounds = {
      minX: localPlayer.x + reach.minX,
      maxX: localPlayer.x + reach.maxX,
      minY: reach.minY + verticalOffset,
      maxY: reach.maxY + verticalOffset,
      minZ: localPlayer.z + reach.minZ,
      maxZ: localPlayer.z + reach.maxZ,
    };
    const path = this.recentBallPath.length > 0
      ? this.recentBallPath
      : [{ ...this.physics.ballBody.translation() }];

    for (let index = 1; index < path.length; index += 1) {
      const start = this.toPlayerLocal(playerId, path[index - 1]!);
      const end = this.toPlayerLocal(playerId, path[index]!);
      const fraction = getSegmentAabbContactFraction(start, end, bounds);
      if (fraction === null) continue;
      return {
        position: {
          x: start.x + (end.x - start.x) * fraction,
          y: start.y + (end.y - start.y) * fraction,
          z: start.z + (end.z - start.z) * fraction,
        },
        frameFraction: (index - 1 + fraction) / (path.length - 1),
      };
    }

    if (path.length === 1) {
      const point = this.toPlayerLocal(playerId, path[0]!);
      const fraction = getSegmentAabbContactFraction(point, point, bounds);
      if (fraction !== null) return { position: point, frameFraction: 1 };
    }
    return null;
  }

  private detectContactEvent(): {
    event: Exclude<BallEvent, "waiting" | "flying">;
    terminal: boolean;
  } | null {
    const position = this.physics.ballBody.translation();
    const isBeyondPlayableCourt =
      Math.abs(position.x) > court.singlesWidth / 2 + ball.radius ||
      Math.abs(position.z) > court.length / 2 + ball.radius;
    if (!this.hasBounced && (isBeyondPlayableCourt || position.y < -ball.radius)) {
      return {
        event: this.serveInFlight ? "serve_fault" : "out",
        terminal: true,
      };
    }

    let hitNet = false;
    this.physics.world.contactPair(this.physics.ballCollider, this.physics.netCollider, () => {
      hitNet = true;
    });
    if (hitNet) return { event: this.serveInFlight ? "serve_fault" : "net", terminal: true };

    let hitGround = false;
    this.physics.world.contactPair(this.physics.ballCollider, this.physics.groundCollider, manifold => {
      hitGround ||= manifold.numSolverContacts() > 0;
    });
    if (!hitGround) {
      this.groundWasContact = false;
      return null;
    }
    if (this.groundWasContact) return null;
    this.groundWasContact = true;
    // Once the first bounce was legal, only another distinct contact ends
    // the point, even if the ball has crossed the baseline or a sideline.
    if (this.hasBounced) return { event: "double_bounce", terminal: true };

    const { x, z } = this.physics.ballBody.translation();
    const opponentHalf = (this.lastHitter === "player1") !== this.endsSwapped ? z < 0 : z > 0;
    if (!opponentHalf || !inSinglesCourt(position)) {
      return { event: this.serveInFlight ? "serve_fault" : "out", terminal: true };
    }

    if (this.serveInFlight && this.lastHitter) {
      const localPosition = this.toPlayerLocal(this.lastHitter, { x, y: position.y, z });
      const box = getServiceBox(this.currentServeSide);
      if (
        localPosition.x < box.minX - ball.radius || localPosition.x > box.maxX + ball.radius ||
        localPosition.z < box.minZ - ball.radius || localPosition.z > box.maxZ + ball.radius
      ) return { event: "serve_fault", terminal: true };
    }

    this.hasBounced = true;
    this.serveInFlight = false;
    return { event: "bounce", terminal: false };
  }

  private toPlayerLocal<T extends Vector2 | Vector3>(playerId: MatchPlayerId, vector: T): T {
    return (playerId === "player1") !== this.endsSwapped ? vector : { ...vector, x: -vector.x, z: -vector.z };
  }

  private toCanonicalVector<T extends Vector3>(playerId: MatchPlayerId, vector: T): T {
    return (playerId === "player1") !== this.endsSwapped ? vector : { ...vector, x: -vector.x, z: -vector.z };
  }
}

function inSinglesCourt({ x, z }: Vector2): boolean {
  return Math.abs(x) <= court.singlesWidth / 2 && Math.abs(z) <= court.length / 2;
}

function isFiniteVector2(value: Vector2): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.z);
}

function getServiceBox(side: ServeSide, depthInset = 0): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const halfWidth = court.singlesWidth / 2;
  const lineMargin = ball.radius + 0.25;
  return {
    minX: side === "deuce" ? -halfWidth + lineMargin : lineMargin,
    maxX: side === "deuce" ? -lineMargin : halfWidth - lineMargin,
    minZ: -court.serviceLineDistance + lineMargin + depthInset,
    maxZ: -court.netClearance - lineMargin,
  };
}
