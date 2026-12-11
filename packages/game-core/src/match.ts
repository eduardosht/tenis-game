export type MatchPlayer = "player1" | "player2";
export type SetsPerMatch = 1 | 3 | 5;
export type GamesPerSet = 1 | 3 | 6;
export type MatchPhase =
  | "playing"
  | "between-points"
  | "between-games"
  | "between-sets"
  | "match-over";
export type ServeSide = "deuce" | "ad";

export type MatchSettings = Readonly<{
  setsPerMatch: SetsPerMatch;
  gamesPerSet: GamesPerSet;
}>;

export type MatchScore = Readonly<{
  settings: MatchSettings;
  phase: MatchPhase;
  points: readonly [number, number];
  games: readonly [number, number];
  sets: readonly [number, number];
  gamesCompletedInSet: number;
  servingPlayer: MatchPlayer;
  serveSide: ServeSide;
  endsSwapped: boolean;
  intervalRemainingMs: number;
  winner: MatchPlayer | null;
  lastPointWinner: MatchPlayer | null;
  lastPointResult: "point" | "game" | "set" | "match" | null;
}>;

const POINT_INTERVAL_MS = 2_000;
const GAME_INTERVAL_MS = 5_000;
const SET_INTERVAL_MS = 10_000;
const POINT_LABELS = ["0", "15", "30", "40"] as const;

/** Creates a score state. The creator always serves the first game. */
export function createMatchScore(
  settings: MatchSettings,
  creator: MatchPlayer = "player1",
): MatchScore {
  if (![1, 3, 5].includes(settings.setsPerMatch)) {
    throw new RangeError("A partida deve ser configurada para 1, 3 ou 5 sets.");
  }
  if (![1, 3, 6].includes(settings.gamesPerSet)) {
    throw new RangeError("Cada set deve ter 1, 3 ou 6 games.");
  }

  return {
    settings: { ...settings },
    phase: "playing",
    points: [0, 0],
    games: [0, 0],
    sets: [0, 0],
    gamesCompletedInSet: 0,
    servingPlayer: creator,
    serveSide: "deuce",
    endsSwapped: false,
    intervalRemainingMs: 0,
    winner: null,
    lastPointWinner: null,
    lastPointResult: null,
  };
}

/** Applies one point and resolves point, game, set, and match boundaries. */
export function awardMatchPoint(score: MatchScore, pointWinner: MatchPlayer): MatchScore {
  if (score.phase !== "playing") {
    throw new Error("Não é possível pontuar durante um intervalo ou após o fim da partida.");
  }

  const playerIndex = pointWinner === "player1" ? 0 : 1;
  const points: [number, number] = [...score.points];
  points[playerIndex] += 1;
  const opposingIndex = playerIndex === 0 ? 1 : 0;
  if (!hasWonGame(points[playerIndex], points[opposingIndex])) {
    return {
      ...score,
      points,
      phase: "between-points",
      serveSide: otherServeSide(score.serveSide),
      intervalRemainingMs: POINT_INTERVAL_MS,
      lastPointWinner: pointWinner,
      lastPointResult: "point",
    };
  }

  const games: [number, number] = [...score.games];
  games[playerIndex] += 1;
  const gamesCompletedInSet = score.gamesCompletedInSet + 1;
  const endsSwapped = gamesCompletedInSet % 2 === 1 ? !score.endsSwapped : score.endsSwapped;
  const servingPlayer = otherPlayer(score.servingPlayer);

  if (!hasWonSet(games, score.settings.gamesPerSet)) {
    return {
      ...score,
      phase: "between-games",
      points: [0, 0],
      games,
      gamesCompletedInSet,
      servingPlayer,
      serveSide: otherServeSide(score.serveSide),
      endsSwapped,
      intervalRemainingMs: GAME_INTERVAL_MS,
      lastPointWinner: pointWinner,
      lastPointResult: "game",
    };
  }

  const sets: [number, number] = [...score.sets];
  sets[playerIndex] += 1;
  const setsToWin = Math.floor(score.settings.setsPerMatch / 2) + 1;
  const matchWon = sets[playerIndex] >= setsToWin;
  return {
    ...score,
    phase: matchWon ? "match-over" : "between-sets",
    points: [0, 0],
    games: [0, 0],
    sets,
    gamesCompletedInSet: 0,
    servingPlayer,
    serveSide: otherServeSide(score.serveSide),
    endsSwapped,
    intervalRemainingMs: matchWon ? 0 : SET_INTERVAL_MS,
    winner: matchWon ? pointWinner : null,
    lastPointWinner: pointWinner,
    lastPointResult: matchWon ? "match" : "set",
  };
}

/** Decreases the scheduled break and resumes play once it expires. */
export function advanceMatchInterval(score: MatchScore, elapsedMs: number): MatchScore {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
    throw new RangeError("O tempo decorrido deve ser um número finito e não negativo.");
  }
  if (score.phase === "playing" || score.phase === "match-over" || elapsedMs === 0) {
    return score;
  }

  const intervalRemainingMs = Math.max(0, score.intervalRemainingMs - elapsedMs);
  if (intervalRemainingMs > 0) return { ...score, intervalRemainingMs };
  return { ...score, phase: "playing", intervalRemainingMs: 0 };
}

/** Returns tennis-style point labels, including deuce and advantage. */
export function getPointDisplay(points: readonly [number, number]): readonly [string, string] {
  const [player1Points, player2Points] = points;
  if (player1Points >= 3 && player2Points >= 3) {
    if (player1Points === player2Points) return ["Deuce", "Deuce"];
    if (player1Points > player2Points) return ["Vantagem", "40"];
    return ["40", "Vantagem"];
  }

  return [
    POINT_LABELS[Math.min(player1Points, 3)] ?? "40",
    POINT_LABELS[Math.min(player2Points, 3)] ?? "40",
  ];
}

function hasWonGame(playerPoints: number, opponentPoints: number): boolean {
  return playerPoints >= 4 && playerPoints - opponentPoints >= 2;
}

function hasWonSet(games: readonly [number, number], gamesPerSet: GamesPerSet): boolean {
  const highScore = Math.max(...games);
  const difference = Math.abs(games[0] - games[1]);
  if (gamesPerSet === 1) return highScore >= 1;
  return highScore >= gamesPerSet && difference >= 2;
}

function otherPlayer(player: MatchPlayer): MatchPlayer {
  return player === "player1" ? "player2" : "player1";
}

function otherServeSide(side: ServeSide): ServeSide {
  return side === "deuce" ? "ad" : "deuce";
}
