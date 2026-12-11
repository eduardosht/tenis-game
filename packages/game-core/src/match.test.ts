import { describe, expect, it } from "vitest";
import {
  advanceMatchInterval,
  awardMatchPoint,
  createMatchScore,
  getPointDisplay,
  type MatchPlayer,
  type MatchScore,
} from "./match.js";

function continueIfPaused(score: MatchScore): MatchScore {
  return score.phase === "playing" || score.phase === "match-over"
    ? score
    : advanceMatchInterval(score, score.intervalRemainingMs);
}

function awardPoints(
  score: MatchScore,
  player: MatchPlayer,
  count: number,
): MatchScore {
  let result = score;
  for (let index = 0; index < count; index += 1) {
    result = awardMatchPoint(continueIfPaused(result), player);
  }
  return result;
}

function awardGames(
  score: MatchScore,
  player: MatchPlayer,
  count: number,
): MatchScore {
  let result = score;
  for (let index = 0; index < count; index += 1) {
    result = awardPoints(continueIfPaused(result), player, 4);
  }
  return result;
}

describe("approved tennis scoring rules", () => {
  it("starts at love-all with the creator serving first", () => {
    const score = createMatchScore({ setsPerMatch: 3, gamesPerSet: 6 }, "player2");

    expect(score.points).toEqual([0, 0]);
    expect(score.games).toEqual([0, 0]);
    expect(score.sets).toEqual([0, 0]);
    expect(score.servingPlayer).toBe("player2");
    expect(score.serveSide).toBe("deuce");
    expect(getPointDisplay(score.points)).toEqual(["0", "0"]);
  });

  it("uses the approved 15-30-40 display and pauses two seconds between points", () => {
    let score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 1 });
    score = awardMatchPoint(score, "player1");

    expect(score.points).toEqual([1, 0]);
    expect(score.serveSide).toBe("ad");
    expect(getPointDisplay(score.points)).toEqual(["15", "0"]);
    expect(score.phase).toBe("between-points");
    expect(score.intervalRemainingMs).toBe(2_000);
    expect(advanceMatchInterval(score, 750).intervalRemainingMs).toBe(1_250);
    expect(advanceMatchInterval(score, 2_000).phase).toBe("playing");
  });

  it("alternates the service court after every awarded point", () => {
    let score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 3 });

    score = awardMatchPoint(score, "player1");
    expect(score.serveSide).toBe("ad");
    score = awardMatchPoint(continueIfPaused(score), "player2");
    expect(score.serveSide).toBe("deuce");
  });

  it("requires a two-point margin after deuce and displays advantage", () => {
    let score = createMatchScore({ setsPerMatch: 1, gamesPerSet: 1 });
    score = awardPoints(score, "player1", 3);
    score = awardPoints(score, "player2", 3);
    expect(getPointDisplay(score.points)).toEqual(["Deuce", "Deuce"]);

    score = awardMatchPoint(continueIfPaused(score), "player1");
    expect(getPointDisplay(score.points)).toEqual(["Vantagem", "40"]);
    expect(score.phase).toBe("between-points");
    score = awardMatchPoint(continueIfPaused(score), "player2");
    expect(getPointDisplay(score.points)).toEqual(["Deuce", "Deuce"]);

    score = awardPoints(score, "player1", 2);
    expect(score.lastPointResult).toBe("match");
    expect(score.winner).toBe("player1");
  });

  it("alternates the serve after each game and switches ends after odd-numbered games", () => {
    let score = createMatchScore({ setsPerMatch: 3, gamesPerSet: 3 });
    score = awardPoints(score, "player1", 4);

    expect(score.games).toEqual([1, 0]);
    expect(score.points).toEqual([0, 0]);
    expect(score.servingPlayer).toBe("player2");
    expect(score.endsSwapped).toBe(true);
    expect(score.phase).toBe("between-games");
    expect(score.intervalRemainingMs).toBe(5_000);

    score = awardPoints(score, "player2", 4);
    expect(score.games).toEqual([1, 1]);
    expect(score.servingPlayer).toBe("player1");
    expect(score.endsSwapped).toBe(true);
  });

  it("ends a one-game set after its first game", () => {
    const score = awardPoints(
      createMatchScore({ setsPerMatch: 1, gamesPerSet: 1 }),
      "player1",
      4,
    );

    expect(score.sets).toEqual([1, 0]);
    expect(score.phase).toBe("match-over");
    expect(score.winner).toBe("player1");
    expect(score.intervalRemainingMs).toBe(0);
  });

  it("requires two games of difference for three-game and six-game sets", () => {
    let shortSet = createMatchScore({ setsPerMatch: 3, gamesPerSet: 3 });
    shortSet = awardGames(shortSet, "player1", 2);
    shortSet = awardGames(shortSet, "player2", 2);
    shortSet = awardGames(shortSet, "player1", 1);
    expect(shortSet.games).toEqual([3, 2]);
    expect(shortSet.phase).toBe("between-games");
    shortSet = awardGames(shortSet, "player1", 1);
    expect(shortSet.sets).toEqual([1, 0]);
    expect(shortSet.phase).toBe("between-sets");
    expect(shortSet.intervalRemainingMs).toBe(10_000);

    let standardSet = createMatchScore({ setsPerMatch: 3, gamesPerSet: 6 });
    standardSet = awardGames(standardSet, "player1", 4);
    standardSet = awardGames(standardSet, "player2", 4);
    standardSet = awardGames(standardSet, "player1", 2);
    expect(standardSet.sets).toEqual([1, 0]);
    expect(standardSet.lastPointResult).toBe("set");
  });

  it("finishes best-of-three after two sets and best-of-five after three", () => {
    let bestOfThree = createMatchScore({ setsPerMatch: 3, gamesPerSet: 1 });
    bestOfThree = awardPoints(bestOfThree, "player1", 4);
    bestOfThree = awardPoints(bestOfThree, "player1", 4);
    expect(bestOfThree.winner).toBe("player1");

    let bestOfFive = createMatchScore({ setsPerMatch: 5, gamesPerSet: 1 });
    bestOfFive = awardPoints(bestOfFive, "player2", 4);
    bestOfFive = awardPoints(bestOfFive, "player2", 4);
    expect(bestOfFive.winner).toBeNull();
    bestOfFive = awardPoints(bestOfFive, "player2", 4);
    expect(bestOfFive.winner).toBe("player2");
    expect(bestOfFive.sets).toEqual([0, 3]);
  });

  it("rejects invalid match formats, scoring during an interval, and negative elapsed time", () => {
    expect(() => createMatchScore({ setsPerMatch: 2 as 1, gamesPerSet: 6 })).toThrow(RangeError);
    expect(() => createMatchScore({ setsPerMatch: 3, gamesPerSet: 5 as 3 })).toThrow(RangeError);

    const paused = awardMatchPoint(
      createMatchScore({ setsPerMatch: 1, gamesPerSet: 1 }),
      "player1",
    );
    expect(() => awardMatchPoint(paused, "player2")).toThrow();
    expect(() => advanceMatchInterval(paused, -1)).toThrow(RangeError);
  });
});
