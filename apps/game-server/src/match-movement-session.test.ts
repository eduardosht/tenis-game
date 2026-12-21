import { describe, expect, it } from "vitest";
import { trainingDefaults } from "@tennis-duel/game-config";
import { MatchMovementSession } from "./match-movement-session.js";

const participants = [
  { sessionId: "host", id: "player1" as const },
  { sessionId: "guest", id: "player2" as const },
];

describe("MatchMovementSession", () => {
  it.each(["deuce", "ad"] as const)("keeps both servers behind the %s baseline on either end", side => {
    const session = new MatchMovementSession(participants);
    const { length, singlesWidth, baselineRunoff } = trainingDefaults.court;
    for (const swapped of [false, true]) {
      session.endsSwapped = swapped;
      for (const { id, sessionId } of participants) {
        session.holdForServe(id, side);
        const { position } = session.getPlayerSnapshot(sessionId)!;
        const sign = (id === "player1") !== swapped ? 1 : -1;
        const localX = position.x * sign * (side === "deuce" ? 1 : -1);
        expect(localX).toBeGreaterThan(0.7);
        expect(localX).toBeLessThan(singlesWidth / 2 - 0.7);
        expect(position.z * sign).toBeGreaterThan(length / 2 + 0.6);
        expect(position.z * sign).toBeLessThanOrEqual(length / 2 + baselineRunoff);
      }
    }
  });

  it("locks only the server, preserves aim, and mirrors the stance after changing ends", () => {
    const session = new MatchMovementSession(participants);
    const aim = { x: -1, z: -4 };
    session.holdForServe("player1", "deuce");
    const start = session.getPlayerSnapshot("host")!;
    for (const { sessionId } of participants) {
      session.acceptInput(sessionId, { action: "move", seq: 1, tick: 0, direction: { x: 1, z: 0 }, sprint: true, aim }, 10);
    }
    session.holdForServe("player1", "deuce");
    session.step(20);
    expect(session.getPlayerSnapshot("host")).toMatchObject({ position: start.position, aim, stamina: start.stamina, sprinting: false });
    expect(session.getPlayerSnapshot("guest")!.position.x).toBeLessThan(0);
    session.endsSwapped = true;
    session.holdForServe("player2", "ad");
    expect(session.getPlayerSnapshot("guest")!.position.x).toBeLessThan(0);
    expect(session.getPlayerSnapshot("guest")!.position.z).toBeGreaterThan(0);
  });

  it("spends shared stamina only when the full power cost is available", () => {
    const session = new MatchMovementSession(participants);
    const maxStamina = trainingDefaults.player.staminaMax;

    expect(session.consumeStamina("host", maxStamina * 0.25)).toBe(true);
    expect(session.getPlayerSnapshot("host")?.stamina).toBe(maxStamina * 0.75);
    expect(session.consumeStamina("host", maxStamina * 0.8)).toBe(false);
    expect(session.getPlayerSnapshot("host")?.stamina).toBe(maxStamina * 0.75);
  });

  it("jumps from the floor, spends configured stamina once, and lands on server ticks", () => {
    const session = new MatchMovementSession(participants);
    const cost = trainingDefaults.player.jump.staminaCost;
    const initial = session.getPlayerSnapshot("host")!;

    expect(initial.jumpHeight).toBe(0);
    expect(session.jump("host")).toBe(true);
    expect(session.getPlayerSnapshot("host")?.stamina).toBe(trainingDefaults.player.staminaMax - cost);
    expect(session.jump("host")).toBe(false);
    session.step(0);
    expect(session.getPlayerSnapshot("host")!.jumpHeight).toBeGreaterThan(0);
    for (let tick = 1; tick <= 90; tick += 1) session.step(tick * 1_000 / 60);
    expect(session.getPlayerSnapshot("host")!.jumpHeight).toBe(0);
  });

  it("rejects jumps without enough stamina or for an unknown player", () => {
    const session = new MatchMovementSession(participants);
    const jumpCost = trainingDefaults.player.jump.staminaCost;
    session.consumeStamina("host", trainingDefaults.player.staminaMax - jumpCost + 1);

    expect(session.jump("host")).toBe(false);
    expect(session.jump("unknown")).toBe(false);
    expect(session.getPlayerSnapshot("host")!.jumpHeight).toBe(0);
  });

  it("preserves stamina, controls and canonical dash positions across an end change", () => {
    const session = new MatchMovementSession(participants);
    session.consumeStamina("host", 30);
    const before = session.getPlayerSnapshot("host")!;
    session.endsSwapped = true;
    const after = session.getPlayerSnapshot("host")!;
    expect(after.position.z).toBe(-before.position.z);
    expect(after.stamina).toBe(before.stamina);
    expect(session.teleportTo("host", { x: -1, z: -5 })).toBe(true);
    expect(session.getPlayerSnapshot("host")!.position).toEqual({ x: -1, z: -5 });
    session.acceptInput("host", { seq: 1, tick: 0, action: "move", direction: { x: 0, z: -1 }, sprint: false }, 0);
    session.step(0);
    expect(session.getPlayerSnapshot("host")!.position.z).toBeGreaterThan(-5);
    session.endsSwapped = false;
    expect(session.getPlayerSnapshot("host")!.position.z).toBeGreaterThan(0);
  });

  it("applies accepted movement on server ticks and mirrors the second player", () => {
    const session = new MatchMovementSession(participants);
    const initial = session.getSnapshot();
    const hostStart = initial.find((player) => player.id === "player1")!.position;
    const guestStart = initial.find((player) => player.id === "player2")!.position;

    expect(guestStart.z).toBe(-hostStart.z);
    expect(session.acceptInput("host", {
      seq: 1,
      tick: 0,
      action: "move",
      direction: { x: 1, z: 0 },
      sprint: false,
    }, 0)).toEqual({ accepted: true, ackSeq: 1 });
    expect(session.acceptInput("guest", {
      seq: 1,
      tick: 0,
      action: "move",
      direction: { x: 0, z: -1 },
      sprint: false,
    }, 0).accepted).toBe(true);

    const moved = session.step(0);
    const hostAfter = moved.find((player) => player.id === "player1")!;
    const guestAfter = moved.find((player) => player.id === "player2")!;

    expect(hostAfter.position.x).toBeGreaterThan(hostStart.x);
    expect(guestAfter.position.z).toBeGreaterThan(guestStart.z);
    expect(hostAfter.ackSeq).toBe(1);
    expect(session.getSnapshot().find((player) => player.id === "player2")?.stamina)
      .toBe(trainingDefaults.player.staminaMax);
  });

  it("keeps the Time Slow activator at normal movement speed and slows the opponent by 80%", () => {
    const session = new MatchMovementSession(participants);
    session.acceptInput("host", { seq: 1, tick: 0, action: "move", direction: { x: 1, z: 0 }, sprint: false }, 0);
    session.acceptInput("guest", { seq: 1, tick: 0, action: "move", direction: { x: 1, z: 0 }, sprint: false }, 0);
    const before = session.getSnapshot();
    const hostBefore = before.find((player) => player.id === "player1")!.position.x;
    const guestBefore = before.find((player) => player.id === "player2")!.position.x;
    const after = session.step(20, "player1", 0.2);
    const hostDistance = after.find((player) => player.id === "player1")!.position.x - hostBefore;
    const guestDistance = after.find((player) => player.id === "player2")!.position.x - guestBefore;
    expect(Math.abs(hostDistance) / Math.abs(guestDistance)).toBeCloseTo(5, 5);
  });

  it("does not consume sequence numbers for unsupported gameplay actions", () => {
    const session = new MatchMovementSession(participants);

    expect(session.acceptInput("host", {
      seq: 1,
      tick: 0,
      action: "jump",
    }, 0)).toEqual({ accepted: false, reason: "unsupported_action" });
    expect(session.acceptInput("host", {
      seq: 1,
      tick: 0,
      action: "move",
      direction: { x: 0, z: 0 },
      sprint: false,
    }, 1)).toEqual({ accepted: true, ackSeq: 1 });
  });

  it("rejects out-of-court aim without consuming the input sequence", () => {
    const session = new MatchMovementSession(participants);

    expect(session.acceptSequencedInput("host", {
      seq: 1,
      tick: 0,
      action: "move",
      direction: { x: 0, z: 0 },
      sprint: false,
      aim: { x: 0, z: 100_000 },
    }, 0)).toEqual({ accepted: false, reason: "invalid_input" });
    expect(session.acceptInput("host", {
      seq: 1,
      tick: 0,
      action: "move",
      direction: { x: 0, z: 0 },
      sprint: false,
      aim: { x: 0, z: -2 },
    }, 1)).toEqual({ accepted: true, ackSeq: 1 });
  });

  it("rejects input from sessions that do not own a player", () => {
    const session = new MatchMovementSession(participants);

    expect(session.acceptInput("outsider", {
      seq: 1,
      tick: 0,
      action: "move",
      direction: { x: 0, z: 0 },
      sprint: false,
    }, 0)).toEqual({ accepted: false, reason: "unknown_player" });
  });

  it("coalesces rapid movement updates without losing a stop command", () => {
    const session = new MatchMovementSession(participants);

    for (let seq = 1; seq <= 30; seq += 1) {
      expect(session.acceptInput("host", {
        seq,
        tick: 0,
        action: "move",
        direction: { x: 1, z: 0 },
        sprint: false,
      }, 0).accepted).toBe(true);
      session.step(0);
    }

    const beforeStop = session.getSnapshot().find((player) => player.id === "player1")!.position;
    expect(session.acceptInput("host", {
      seq: 31,
      tick: 0,
      action: "move",
      direction: { x: -1, z: 0 },
      sprint: false,
    }, 0).accepted).toBe(true);
    expect(session.acceptInput("host", {
      seq: 32,
      tick: 0,
      action: "move",
      direction: { x: 0, z: 0 },
      sprint: false,
    }, 0).accepted).toBe(true);
    session.step(0);

    const afterDeferredStop = session.getSnapshot().find((player) => player.id === "player1")!.position;
    expect(afterDeferredStop.x).toBeGreaterThan(beforeStop.x);

    session.step(34);
    const afterAppliedStop = session.getSnapshot().find((player) => player.id === "player1")!.position;
    expect(afterAppliedStop).toEqual(afterDeferredStop);
    expect(session.getSnapshot().find((player) => player.id === "player1")?.ackSeq).toBe(32);
  });
});
