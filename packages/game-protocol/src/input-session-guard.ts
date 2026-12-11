import { isInput, type Input } from "./index.js";

export const CONTINUOUS_STATE_SAMPLE_RATE_HZ = 30;
export const INPUT_TICK_MAX_AGE = 120;
export const INPUT_TICK_MAX_LEAD = 6;
export const DISCRETE_INPUT_RATE_PER_SECOND = 8;
export const DISCRETE_INPUT_BURST = 10;
export const CONTINUOUS_INPUT_MESSAGE_RATE_PER_SECOND = 60;
export const CONTINUOUS_INPUT_MESSAGE_BURST = 60;

const CONTINUOUS_SAMPLE_BURST = CONTINUOUS_STATE_SAMPLE_RATE_HZ;
const CONTINUOUS_SAMPLES_PER_MS = CONTINUOUS_STATE_SAMPLE_RATE_HZ / 1_000;
const DISCRETE_INPUTS_PER_MS = DISCRETE_INPUT_RATE_PER_SECOND / 1_000;
const CONTINUOUS_MESSAGES_PER_MS = CONTINUOUS_INPUT_MESSAGE_RATE_PER_SECOND / 1_000;

export type InputRejectionReason =
  | "invalid_input"
  | "invalid_clock"
  | "stale_sequence"
  | "tick_out_of_window"
  | "event_rate_limited"
  | "continuous_rate_limited";

export type InputAcceptance =
  | { accepted: true; input: Input }
  | { accepted: false; reason: InputRejectionReason };

/** Per-player sequence and continuous-state sampling guard. `nowMs` must be a monotonic server clock. */
export class InputSessionGuard {
  private lastAcceptedSequence = 0;
  private continuousTokens = CONTINUOUS_SAMPLE_BURST;
  private lastRefillAtMs: number | undefined;
  private discreteTokens = DISCRETE_INPUT_BURST;
  private lastDiscreteRefillAtMs: number | undefined;
  private continuousMessageTokens = CONTINUOUS_INPUT_MESSAGE_BURST;
  private lastContinuousMessageRefillAtMs: number | undefined;

  accept(value: unknown, nowMs: number, serverTick?: number): InputAcceptance {
    if (!Number.isFinite(nowMs) || nowMs < 0) {
      return { accepted: false, reason: "invalid_clock" };
    }
    if (!isInput(value)) {
      return { accepted: false, reason: "invalid_input" };
    }
    if (value.seq <= this.lastAcceptedSequence) {
      return { accepted: false, reason: "stale_sequence" };
    }

    if (serverTick !== undefined) {
      if (!Number.isSafeInteger(serverTick) || serverTick < 0) {
        return { accepted: false, reason: "invalid_clock" };
      }
      if (
        value.tick < Math.max(0, serverTick - INPUT_TICK_MAX_AGE) ||
        value.tick > serverTick + INPUT_TICK_MAX_LEAD
      ) return { accepted: false, reason: "tick_out_of_window" };
    }

    if (value.action === "move") {
      if (!this.consumeContinuousMessageToken(nowMs)) {
        return { accepted: false, reason: "continuous_rate_limited" };
      }
    } else if (!this.consumeDiscreteToken(nowMs)) {
      return { accepted: false, reason: "event_rate_limited" };
    }

    this.lastAcceptedSequence = value.seq;
    return { accepted: true, input: value };
  }

  private consumeDiscreteToken(nowMs: number): boolean {
    if (this.lastDiscreteRefillAtMs === undefined) {
      this.lastDiscreteRefillAtMs = nowMs;
    } else if (nowMs > this.lastDiscreteRefillAtMs) {
      this.discreteTokens = Math.min(
        DISCRETE_INPUT_BURST,
        this.discreteTokens + (nowMs - this.lastDiscreteRefillAtMs) * DISCRETE_INPUTS_PER_MS,
      );
      this.lastDiscreteRefillAtMs = nowMs;
    }
    if (this.discreteTokens < 1) return false;
    this.discreteTokens -= 1;
    return true;
  }

  private consumeContinuousMessageToken(nowMs: number): boolean {
    if (this.lastContinuousMessageRefillAtMs === undefined) {
      this.lastContinuousMessageRefillAtMs = nowMs;
    } else if (nowMs > this.lastContinuousMessageRefillAtMs) {
      this.continuousMessageTokens = Math.min(
        CONTINUOUS_INPUT_MESSAGE_BURST,
        this.continuousMessageTokens +
          (nowMs - this.lastContinuousMessageRefillAtMs) * CONTINUOUS_MESSAGES_PER_MS,
      );
      this.lastContinuousMessageRefillAtMs = nowMs;
    }
    if (this.continuousMessageTokens < 1) return false;
    this.continuousMessageTokens -= 1;
    return true;
  }

  shouldApplyContinuousState(nowMs: number): boolean {
    if (!Number.isFinite(nowMs) || nowMs < 0) return false;
    if (this.lastRefillAtMs === undefined) {
      this.lastRefillAtMs = nowMs;
    } else if (nowMs > this.lastRefillAtMs) {
      const elapsedMs = nowMs - this.lastRefillAtMs;
      this.continuousTokens = Math.min(
        CONTINUOUS_SAMPLE_BURST,
        this.continuousTokens + elapsedMs * CONTINUOUS_SAMPLES_PER_MS,
      );
      this.lastRefillAtMs = nowMs;
    }

    if (this.continuousTokens < 1) return false;
    this.continuousTokens -= 1;
    return true;
  }
}
