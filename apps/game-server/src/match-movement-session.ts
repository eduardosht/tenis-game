import { type ServeSide, movePlayer, movementWithPowers, type Vector2 } from "@tennis-duel/game-core";
import { serveStance, trainingDefaults } from "@tennis-duel/game-config";
import {
  InputSessionGuard,
  type InputRejectionReason,
} from "@tennis-duel/game-protocol/input-session-guard";
import { isInput, type Input } from "@tennis-duel/game-protocol";
import type { MatchPlayerId } from "./lobby-session.js";
import { isAimWithinOpponentCourt } from "./match-aim.js";

export const SERVER_SIMULATION_STEP_SECONDS = 1 / 60;

export type MovementParticipant = Readonly<{
  sessionId: string;
  id: MatchPlayerId;
}>;

export type MovementPlayerSnapshot = Readonly<{
  sessionId: string;
  id: MatchPlayerId;
  position: Vector2;
  jumpHeight: number;
  sprinting: boolean;
  poisoned: boolean;
  ackSeq: number;
  stamina: number;
  aim: Vector2;
}>;

export type MovementInputResult =
  | { accepted: true; ackSeq: number }
  | {
      accepted: false;
      reason: "unknown_player" | "unsupported_action" | "invalid_input" | "invalid_clock" |
        "stale_sequence" | "tick_out_of_window" | "event_rate_limited" | "continuous_rate_limited";
    };

export type SequencedInputResult =
  | { accepted: true; ackSeq: number; input: Input }
  | { accepted: false; reason: InputRejectionReason | "unknown_player" };

type RuntimePlayer = {
  participant: MovementParticipant;
  guard: InputSessionGuard;
  position: Vector2;
  direction: Vector2;
  sprint: boolean;
  pendingDirection: Vector2;
  pendingSprint: boolean;
  hasPendingMovement: boolean;
  stamina: number;
  sprinting: boolean;
  poisoned: boolean;
  ackSeq: number;
  aim: Vector2;
  jumpHeight: number;
  jumpVelocity: number;
};

const movementSettings = {
  walkSpeed: trainingDefaults.player.walkSpeed,
  sprintSpeed: trainingDefaults.player.sprintSpeed,
  staminaMax: trainingDefaults.player.staminaMax,
  sprintDrainPerSecond: trainingDefaults.player.sprintDrainPerSecond,
  staminaRegenPerSecond: trainingDefaults.player.staminaRegenPerSecond,
};

const movementBounds = {
  halfWidth: trainingDefaults.court.singlesWidth / 2,
  halfLength: trainingDefaults.court.length / 2,
  sideRunoff: trainingDefaults.court.sideRunoff,
  baselineRunoff: trainingDefaults.court.baselineRunoff,
  netClearance: trainingDefaults.court.netClearance,
};

/** Server-owned movement state for a single match room. Coordinates are canonical court coordinates. */
export class MatchMovementSession {
  endsSwapped = false;
  private readonly players = new Map<string, RuntimePlayer>();

  constructor(participants: readonly MovementParticipant[]) {
    for (const participant of participants) {
      this.players.set(participant.sessionId, {
        participant,
        guard: new InputSessionGuard(),
        position: { ...trainingDefaults.player.start },
        direction: { x: 0, z: 0 },
        sprint: false,
        pendingDirection: { x: 0, z: 0 },
        pendingSprint: false,
        hasPendingMovement: false,
        stamina: trainingDefaults.player.staminaMax,
        sprinting: false,
        poisoned: false,
        ackSeq: 0,
        aim: { x: 0, z: -trainingDefaults.court.length * 0.35 },
        jumpHeight: 0,
        jumpVelocity: 0,
      });
    }
  }

  acceptInput(sessionId: string, value: unknown, nowMs: number): MovementInputResult {
    const player = this.players.get(sessionId);
    if (!player) return { accepted: false, reason: "unknown_player" };

    if (!isInput(value) || value.action !== "move") {
      return { accepted: false, reason: "unsupported_action" };
    }

    const result = this.acceptSequencedInput(sessionId, value, nowMs);
    if (!result.accepted) return result;
    return { accepted: true, ackSeq: result.ackSeq };
  }

  /** Validates and sequences all gameplay actions with the same per-player guard. */
  acceptSequencedInput(
    sessionId: string,
    value: unknown,
    nowMs: number,
    serverTick?: number,
  ): SequencedInputResult {
    const player = this.players.get(sessionId);
    if (!player) return { accepted: false, reason: "unknown_player" };

    if (
      Number.isFinite(nowMs) && nowMs >= 0 &&
      (serverTick === undefined || (Number.isSafeInteger(serverTick) && serverTick >= 0)) &&
      isInput(value) && value.action === "move" && value.aim &&
      !isAimWithinOpponentCourt(value.aim)
    ) {
      return { accepted: false, reason: "invalid_input" };
    }

    const result = player.guard.accept(value, nowMs, serverTick);
    if (!result.accepted) return result;
    const input = result.input;
    player.ackSeq = input.seq;
    if (input.action === "move") {
      player.pendingDirection = input.direction;
      player.pendingSprint = input.sprint;
      player.hasPendingMovement = true;
      if (input.aim) player.aim = input.aim;
    }
    return { accepted: true, ackSeq: input.seq, input };
  }

  getPlayerSnapshot(sessionId: string): MovementPlayerSnapshot | undefined {
    return this.getSnapshot().find((player) => player.sessionId === sessionId);
  }

  consumeStamina(sessionId: string, amount: number): boolean {
    const player = this.players.get(sessionId);
    if (!player || !Number.isFinite(amount) || amount < 0 || player.stamina < amount) return false;
    player.stamina = Math.max(0, player.stamina - amount);
    return true;
  }

  holdForServe(id: MatchPlayerId, side: ServeSide): void {
    for (const player of this.players.values()) {
      if (player.participant.id !== id) continue;
      // Local coordinates, with the launch point just to the racket side.
      const launchX = (side === "deuce" ? 1 : -1) * trainingDefaults.court.singlesWidth / 4;
      player.position = { x: launchX - serveStance.contact.x, z: serveStance.z };
      player.direction = player.pendingDirection = { x: 0, z: 0 };
      player.sprinting = player.sprint = player.pendingSprint = player.hasPendingMovement = false;
      player.jumpHeight = player.jumpVelocity = 0;
    }
  }

  jump(sessionId: string): boolean {
    const player = this.players.get(sessionId);
    if (!player || player.jumpHeight > 0 || player.jumpVelocity > 0) return false;
    if (!this.consumeStamina(sessionId, trainingDefaults.player.jump.staminaCost)) return false;
    player.jumpVelocity = trainingDefaults.player.jump.initialVerticalSpeed;
    return true;
  }

  restoreStamina(sessionId: string, amount: number): boolean {
    const player = this.players.get(sessionId);
    if (!player || !Number.isFinite(amount) || amount < 0) return false;
    player.stamina = Math.min(movementSettings.staminaMax, player.stamina + amount);
    return true;
  }

  teleportTo(sessionId: string, position: Vector2): boolean {
    const player = this.players.get(sessionId);
    if (!player || !Number.isFinite(position.x) || !Number.isFinite(position.z)) return false;
    player.position = (player.participant.id === "player1") !== this.endsSwapped
      ? { ...position }
      : { x: -position.x, z: -position.z };
    player.pendingDirection = { x: 0, z: 0 };
    player.direction = { x: 0, z: 0 };
    player.pendingSprint = false;
    player.sprint = false;
    return true;
  }

  setPoisoned(sessionId: string, poisoned: boolean): void {
    const player = this.players.get(sessionId);
    if (player) player.poisoned = poisoned;
  }

  step(nowMs: number, timeSlowOwner?: MatchPlayerId, timeScale = 1): readonly MovementPlayerSnapshot[] {
    for (const player of this.players.values()) {
      if (player.hasPendingMovement && player.guard.shouldApplyContinuousState(nowMs)) {
        player.direction = player.pendingDirection;
        player.sprint = player.pendingSprint;
        player.hasPendingMovement = false;
      }
      const playerSettings = movementWithPowers(
        movementSettings, player.poisoned,
        timeSlowOwner && player.participant.id !== timeSlowOwner ? timeScale : 1,
        timeSlowOwner ? timeScale : 1,
      );
      const result = movePlayer(
        player.position,
        { x: player.direction.x, z: player.direction.z, sprint: player.sprint },
        SERVER_SIMULATION_STEP_SECONDS,
        player.stamina,
        false,
        playerSettings,
        movementBounds,
      );
      player.position = result.position;
      player.stamina = result.stamina;
      player.sprinting = result.sprinting;
      if (player.jumpHeight > 0 || player.jumpVelocity > 0) {
        player.jumpVelocity += trainingDefaults.physics.gravity.y * SERVER_SIMULATION_STEP_SECONDS;
        player.jumpHeight = Math.max(0, player.jumpHeight + player.jumpVelocity * SERVER_SIMULATION_STEP_SECONDS);
        if (player.jumpHeight === 0) player.jumpVelocity = 0;
      }
    }
    return this.getSnapshot();
  }

  getSnapshot(): readonly MovementPlayerSnapshot[] {
    return [...this.players.values()].map((player) => ({
      sessionId: player.participant.sessionId,
      id: player.participant.id,
      position: this.toCanonicalPosition(player.participant.id, player.position),
      jumpHeight: player.jumpHeight,
      sprinting: player.sprinting,
      poisoned: player.poisoned,
      ackSeq: player.ackSeq,
      stamina: player.stamina,
      aim: player.aim,
    }));
  }

  removePlayer(sessionId: string): void {
    this.players.delete(sessionId);
  }

  private toCanonicalPosition(id: MatchPlayerId, position: Vector2): Vector2 {
    return (id === "player1") !== this.endsSwapped ? position : { x: -position.x, z: -position.z };
  }
}
