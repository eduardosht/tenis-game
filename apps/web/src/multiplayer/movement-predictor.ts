import { clampToOwnSide, movePlayer, movementWithPowers, type MovementInput, type Vector2 } from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";

export type MovementCommand = Readonly<{ x: number; z: number; sprint: boolean; poisoned?: boolean; slowed?: boolean; timeSlow?: boolean }>;
export type MovementSample = Readonly<{ seq: number; command: MovementCommand; deltaSeconds: number }>;
export type MovementPrediction = Readonly<{ position: Vector2; stamina: number }>;

const settings = {
  walkSpeed: trainingDefaults.player.walkSpeed,
  sprintSpeed: trainingDefaults.player.sprintSpeed,
  staminaMax: trainingDefaults.player.staminaMax,
  sprintDrainPerSecond: trainingDefaults.player.sprintDrainPerSecond,
  staminaRegenPerSecond: trainingDefaults.player.staminaRegenPerSecond,
};
const bounds = {
  halfWidth: trainingDefaults.court.singlesWidth / 2,
  halfLength: trainingDefaults.court.length / 2,
  sideRunoff: trainingDefaults.court.sideRunoff,
  baselineRunoff: trainingDefaults.court.baselineRunoff,
  netClearance: trainingDefaults.court.netClearance,
};
const MAX_PENDING_MOVEMENT_SAMPLES = 120;

// Only the difference already present BEFORE this frame's input is a correction.
// Easing the entire predicted position would delay turns and the initial step.
export function createLocalMovementView() {
  let displayed: Vector2 | undefined;
  return (before: Vector2, after: Vector2, dt: number): Vector2 => {
    const dx = (displayed ?? before).x - before.x;
    const dz = (displayed ?? before).z - before.z;
    const error = Math.hypot(dx, dz);
    if (error < 0.001 || error >= 0.75 || !(dt > 0 && dt < 0.25)) {
      displayed = after;
      return after;
    }

    const step = Math.hypot(after.x - before.x, after.z - before.z);
    // Even when several acknowledgements arrive together, do not undo a step.
    const recovery = Math.min(1 - Math.exp(-dt / 0.075), step > 0 ? step * 0.65 / error : 1);
    displayed = clampToOwnSide({
      x: after.x + dx * (1 - recovery),
      z: after.z + dz * (1 - recovery),
    }, bounds);
    return displayed;
  };
}

/** Predicts local movement and replays only commands that the server has not acknowledged. */
export class MovementPredictor {
  private position: Vector2;
  private stamina: number;
  private lastServerTick = -1;
  private lastAckSeq = 0;
  private pendingSamples: MovementSample[] = [];

  constructor(initialPosition: Vector2 = trainingDefaults.player.start, stamina = settings.staminaMax) {
    this.position = { ...initialPosition };
    this.stamina = clamp(stamina, 0, settings.staminaMax);
  }

  predict(seq: number, command: MovementCommand, deltaSeconds: number): MovementPrediction {
    if (!Number.isSafeInteger(seq) || seq <= 0 || !isValidMovement(command) ||
        !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return this.getSnapshot();

    this.pendingSamples.push({ seq, command: { ...command }, deltaSeconds });
    if (this.pendingSamples.length > MAX_PENDING_MOVEMENT_SAMPLES) {
      this.pendingSamples.splice(0, this.pendingSamples.length - MAX_PENDING_MOVEMENT_SAMPLES);
    }
    this.apply(command, deltaSeconds);
    return this.getSnapshot();
  }

  reconcile(
    serverPosition: Vector2,
    serverStamina: number,
    ackSeq: number,
    serverTick: number,
  ): MovementPrediction {
    if (!isFiniteVector(serverPosition) || !Number.isFinite(serverStamina) ||
        !Number.isSafeInteger(ackSeq) || ackSeq < this.lastAckSeq ||
        !Number.isSafeInteger(serverTick) || serverTick < this.lastServerTick) return this.getSnapshot();

    this.lastAckSeq = ackSeq;
    this.lastServerTick = serverTick;
    this.position = { ...serverPosition };
    this.stamina = clamp(serverStamina, 0, settings.staminaMax);
    this.pendingSamples = this.pendingSamples.filter((sample) => sample.seq > ackSeq);
    for (const sample of this.pendingSamples) this.apply(sample.command, sample.deltaSeconds);
    return this.getSnapshot();
  }

  getSnapshot(): MovementPrediction {
    return { position: { ...this.position }, stamina: this.stamina };
  }

  private apply(command: MovementCommand, deltaSeconds: number): void {
    const input: MovementInput = { ...command };
    const result = movePlayer(
      this.position,
      input,
      deltaSeconds,
      this.stamina,
      false,
      movementWithPowers(settings, !!command.poisoned, command.slowed ? 0.2 : 1, command.timeSlow ? 0.2 : 1),
      bounds,
    );
    this.position = result.position;
    this.stamina = result.stamina;
  }
}

function isValidMovement(value: MovementCommand): boolean {
  return isFiniteVector(value) && typeof value.sprint === "boolean" &&
    Math.abs(value.x) <= 1 && Math.abs(value.z) <= 1;
}

function isFiniteVector(value: Vector2): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.z);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}
