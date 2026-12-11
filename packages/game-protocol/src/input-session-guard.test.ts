import { describe, expect, it } from "vitest";
import { InputSessionGuard } from "./input-session-guard.js";

function move(seq: number) {
  return {
    seq,
    tick: 10,
    action: "move",
    direction: { x: 0, z: 0 },
    sprint: false,
  };
}

function event(seq: number) {
  return { seq, tick: 10, action: "jump" };
}

describe("InputSessionGuard", () => {
  it("accepts increasing sequence numbers, allows gaps, and rejects duplicates or older inputs", () => {
    const guard = new InputSessionGuard();

    expect(guard.accept(move(4), 0).accepted).toBe(true);
    expect(guard.accept(move(4), 1)).toEqual({ accepted: false, reason: "stale_sequence" });
    expect(guard.accept(move(3), 2)).toEqual({ accepted: false, reason: "stale_sequence" });
    expect(guard.accept(move(8), 3).accepted).toBe(true);
  });

  it("does not consume sequence state for malformed input", () => {
    const guard = new InputSessionGuard();

    expect(guard.accept({ ...move(3), sprint: "yes" }, 0)).toEqual({
      accepted: false,
      reason: "invalid_input",
    });
    expect(guard.accept(move(1), 1).accepted).toBe(true);
  });

  it("samples continuous state at up to 30 times per second with a replenishing burst", () => {
    const guard = new InputSessionGuard();

    for (let seq = 1; seq <= 30; seq += 1) {
      expect(guard.accept(move(seq), 0).accepted).toBe(true);
      expect(guard.shouldApplyContinuousState(0)).toBe(true);
    }
    expect(guard.shouldApplyContinuousState(0)).toBe(false);
    expect(guard.accept(move(31), 0).accepted).toBe(true);
    expect(guard.shouldApplyContinuousState(34)).toBe(true);
    expect(guard.shouldApplyContinuousState(34)).toBe(false);
  });

  it("rejects invalid clock values without advancing the sequence", () => {
    const guard = new InputSessionGuard();

    expect(guard.accept(move(1), Number.NaN)).toEqual({
      accepted: false,
      reason: "invalid_clock",
    });
    expect(guard.accept(move(1), 0).accepted).toBe(true);
  });

  it("rejects ticks outside the allowed history and lead without consuming the sequence", () => {
    const guard = new InputSessionGuard();

    expect(guard.accept(move(1), 0, 200)).toEqual({ accepted: false, reason: "tick_out_of_window" });
    expect(guard.accept({ ...move(1), tick: 80 }, 1, 200).accepted).toBe(true);
    expect(guard.accept({ ...move(2), tick: 207 }, 2, 200)).toEqual({
      accepted: false,
      reason: "tick_out_of_window",
    });
    expect(guard.accept({ ...move(2), tick: 206 }, 3, 200).accepted).toBe(true);
  });

  it("limits discrete actions with a token bucket while allowing gradual recovery", () => {
    const guard = new InputSessionGuard();

    for (let seq = 1; seq <= 10; seq += 1) {
      expect(guard.accept(event(seq), 0).accepted).toBe(true);
    }
    expect(guard.accept(event(11), 0)).toEqual({ accepted: false, reason: "event_rate_limited" });
    expect(guard.accept(event(12), 125).accepted).toBe(true);
  });

  it("caps movement messages at 60 per second independently from 30 Hz simulation sampling", () => {
    const guard = new InputSessionGuard();

    for (let seq = 1; seq <= 60; seq += 1) {
      expect(guard.accept(move(seq), 0).accepted).toBe(true);
    }
    expect(guard.accept(move(61), 0)).toEqual({
      accepted: false,
      reason: "continuous_rate_limited",
    });
    expect(guard.accept(move(62), 17).accepted).toBe(true);
  });
});
