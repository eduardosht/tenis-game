import { awardMatchPoint, type MatchScore } from "@tennis-duel/game-core";
import type { BallEvent } from "./match-ball-simulation.js";
import type { MatchPlayerId } from "./lobby-session.js";

/** Converts only terminal server-observed ball events into score changes. */
export function scoreBallEvent(
  score: MatchScore,
  event: BallEvent,
  lastHitter: MatchPlayerId | null,
  serveFaults = 0,
): MatchScore | null {
  if (score.phase !== "playing" || !lastHitter) return null;
  if (event === "bounce" || event === "flying" || event === "waiting") return null;
  if (event === "serve_fault" && serveFaults < 2) return null;

  const pointWinner = event === "double_bounce"
    ? lastHitter
    : lastHitter === "player1" ? "player2" : "player1";
  return awardMatchPoint(score, pointWinner);
}
