import { describe, expect, it } from "vitest";
import { trainingDefaults } from "@tennis-duel/game-config";
import { isAimWithinOpponentCourt } from "./match-aim.js";

const halfWidth = trainingDefaults.court.singlesWidth / 2;
const halfLength = trainingDefaults.court.length / 2;
const netClearance = trainingDefaults.court.netClearance;

describe("isAimWithinOpponentCourt", () => {
  it("accepts targets inside and on the singles-court boundaries", () => {
    expect(isAimWithinOpponentCourt({ x: 0, z: -1 })).toBe(true);
    expect(isAimWithinOpponentCourt({ x: -halfWidth, z: -halfLength })).toBe(true);
    expect(isAimWithinOpponentCourt({ x: halfWidth, z: -netClearance })).toBe(true);
  });

  it("rejects targets outside the singles court or on the player's side", () => {
    expect(isAimWithinOpponentCourt({ x: -halfWidth - 0.01, z: -1 })).toBe(false);
    expect(isAimWithinOpponentCourt({ x: halfWidth + 0.01, z: -1 })).toBe(false);
    expect(isAimWithinOpponentCourt({ x: 0, z: -halfLength - 0.01 })).toBe(false);
    expect(isAimWithinOpponentCourt({ x: 0, z: -netClearance + 0.01 })).toBe(false);
    expect(isAimWithinOpponentCourt({ x: 0, z: 0 })).toBe(false);
  });

  it("rejects non-finite coordinates", () => {
    expect(isAimWithinOpponentCourt({ x: Number.NaN, z: -1 })).toBe(false);
    expect(isAimWithinOpponentCourt({ x: 0, z: Number.POSITIVE_INFINITY })).toBe(false);
  });
});
