import { describe, expect, it } from "vitest";
import { isInput, isSelectColorMessage, isSelectLoadoutMessage, MESSAGE_TYPES, type Input, type PrivateState, type Snapshot } from "./index.js";

describe("documented game protocol contracts", () => {
  it("accepts a sequenced movement state with sprint and current aim", () => {
    const input: Input = {
      seq: 8,
      tick: 120,
      action: "move",
      direction: { x: 0.5, z: -1 },
      aim: { x: 0, z: 1 },
      sprint: true,
    };

    expect(isInput(input)).toBe(true);
  });

  it("accepts a charged shot with an explicit kind", () => {
    expect(isInput({ seq: 1, tick: 0, action: "chargeStart", shotType: "regular" })).toBe(true);
    expect(isInput({ seq: 2, tick: 1, action: "chargeStart", shotType: "smash" })).toBe(true);
    expect(isInput({ seq: 3, tick: 2, action: "chargeRelease" })).toBe(true);
    expect(isInput({ seq: 4, tick: 3, action: "chargeCancel" })).toBe(true);
  });

  it("rejects malformed values and fields outside the documented payload", () => {
    expect(isInput({ seq: 1, tick: 1, action: "fly" })).toBe(false);
    expect(
      isInput({ seq: 1, tick: 1, action: "move", direction: { x: Infinity, z: 0 } }),
    ).toBe(false);
    expect(isInput({ seq: 1, tick: 1, action: "move", slot: 3 })).toBe(false);
    expect(isInput({ seq: 1.5, tick: 1, action: "jump" })).toBe(false);
    expect(isInput({ seq: 1, tick: -1, action: "jump" })).toBe(false);
    expect(isInput({ seq: 1, tick: 1, action: "move", direction: { x: 1.01, z: 0 }, sprint: false })).toBe(false);
    expect(isInput({ seq: 1, tick: 1, action: "move", direction: { x: 0, z: 0 } })).toBe(false);
    expect(isInput({ seq: 1, tick: 1, action: "chargeStart", shotType: "volley" })).toBe(false);
    expect(isInput({ seq: 2, tick: 1, action: "chargeCancel", unexpected: true })).toBe(false);
    expect(isInput({ seq: 1, tick: 1, action: "smash" })).toBe(false);
    expect(isInput({ seq: 1, tick: 1, action: "move", playerId: "client-provided" })).toBe(
      false,
    );
  });

  it("exposes the documented message names and state payloads", () => {
    const snapshot: Snapshot = {
      tick: 120,
      phase: "rally",
      ball: { position: [0, 0, 0], velocity: [0, 0, 0] },
      players: [{ id: "player-1", position: [0, 0, 0], animation: "idle" }],
      score: { points: [0, 0], games: [0, 0], sets: [0, 0] },
      effects: [],
    };
    const privateState: PrivateState = {
      ackSeq: 8,
      stamina: 100,
      cooldownMs: [],
    };

    expect(snapshot.tick).toBe(120);
    expect(privateState.ackSeq).toBe(8);
    expect(MESSAGE_TYPES).toContain("privateState");
    expect(MESSAGE_TYPES).toContain("selectLoadout");
    expect(MESSAGE_TYPES).toContain("selectColor");
  });

  it("validates loadout selection without accepting client-owned identity fields", () => {
    const allAbilities = ["timeSlow", "curveShot", "recovery", "flashDash", "poisonShot"];
    expect(isSelectLoadoutMessage({ abilities: allAbilities })).toBe(true);
    expect(isSelectLoadoutMessage({ abilities: allAbilities.slice(0, 3) })).toBe(false);
    expect(isSelectLoadoutMessage({ abilities: ["timeSlow", "curveShot", "recovery", "flashDash", "flashDash"] })).toBe(false);
    expect(isSelectLoadoutMessage({ abilities: allAbilities, playerId: "player1" })).toBe(false);
    expect(isSelectLoadoutMessage({ timeSlowSlot: 2 })).toBe(false);
  });

  it("accepts ability activation for each of the five equipped powers", () => {
    for (const slot of [0, 1, 2, 3, 4]) {
      expect(isInput({ seq: slot + 1, tick: 1, action: "ability", slot })).toBe(true);
    }
    expect(isInput({ seq: 6, tick: 1, action: "ability", slot: 5 })).toBe(false);
  });

  it("validates a lobby color without accepting client-owned identity fields", () => {
    expect(isSelectColorMessage({ color: "blue" })).toBe(true);
    expect(isSelectColorMessage({ color: "red" })).toBe(true);
    expect(isSelectColorMessage({ color: "green" })).toBe(false);
    expect(isSelectColorMessage({ color: "blue", playerId: "player1" })).toBe(false);
  });
});
