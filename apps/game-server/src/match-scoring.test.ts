import { describe, expect, it } from "vitest";
import { createMatchScore } from "@tennis-duel/game-core";
import { scoreBallEvent } from "./match-scoring.js";

describe("scoreBallEvent", () => {
  it("awards a net or out error to the opponent of the hitter", () => {
    const score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 3 });

    expect(scoreBallEvent(score, "net", "player1")?.points).toEqual([0, 1]);
    expect(scoreBallEvent(score, "out", "player2")?.points).toEqual([1, 0]);
  });

  it("awards a double bounce to the last player who hit the ball", () => {
    const score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 3 });

    expect(scoreBallEvent(score, "double_bounce", "player2")?.points).toEqual([0, 1]);
  });

  it("keeps a first serve fault in play and loses the point after the second fault", () => {
    const score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 3 });

    expect(scoreBallEvent(score, "serve_fault", "player1", 1)).toBeNull();
    expect(scoreBallEvent(score, "serve_fault", "player1", 2)?.points).toEqual([0, 1]);
  });

  it("does not score a legal first bounce or an unknown hitter", () => {
    const score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 3 });

    expect(scoreBallEvent(score, "bounce", "player1")).toBeNull();
    expect(scoreBallEvent(score, "out", null)).toBeNull();
  });
});
