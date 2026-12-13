import { movePlayer, type Vector2 } from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";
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
  sprinting: boolean;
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
  ackSeq: number;
  aim: Vector2;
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
        ackSeq: 0,
        aim: { x: 0, z: -trainingDefaults.court.length * 0.35 },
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

  consumeShotStamina(sessionId: string, amount: number): boolean {
    const player = this.players.get(sessionId);
    if (!player || !Number.isFinite(amount) || amount < 0 || player.stamina < amount) return false;
    player.stamina = Math.max(0, player.stamina - amount);
    return true;
  }

  step(nowMs: number, timeSlowOwner?: MatchPlayerId, timeScale = 1): readonly MovementPlayerSnapshot[] {
    for (const player of this.players.values()) {
      if (player.hasPendingMovement && player.guard.shouldApplyContinuousState(nowMs)) {
        player.direction = player.pendingDirection;
        player.sprint = player.pendingSprint;
        player.hasPendingMovement = false;
      }
      const result = movePlayer(
        player.position,
        { x: player.direction.x, z: player.direction.z, sprint: player.sprint },
        SERVER_SIMULATION_STEP_SECONDS * (timeSlowOwner && player.participant.id !== timeSlowOwner ? timeScale : 1),
        player.stamina,
        false,
        movementSettings,
        movementBounds,
      );
      player.position = result.position;
      const slowedResources = timeSlowOwner !== undefined && timeScale < 1;
      player.stamina = slowedResources
        ? Math.max(0, Math.min(movementSettings.staminaMax, player.stamina + (result.stamina - player.stamina) * timeScale))
        : result.stamina;
      player.sprinting = result.sprinting;
    }
    return this.getSnapshot();
  }

  getSnapshot(): readonly MovementPlayerSnapshot[] {
    return [...this.players.values()].map((player) => ({
      sessionId: player.participant.sessionId,
      id: player.participant.id,
      position: this.toCanonicalPosition(player.participant.id, player.position),
      sprinting: player.sprinting,
      ackSeq: player.ackSeq,
      stamina: player.stamina,
      aim: player.aim,
    }));
  }

  removePlayer(sessionId: string): void {
    this.players.delete(sessionId);
  }

  private toCanonicalPosition(id: MatchPlayerId, position: Vector2): Vector2 {
    return id === "player1" ? position : { x: -position.x, z: -position.z };
  }
}
