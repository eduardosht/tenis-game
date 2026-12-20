import { MULTIPLAYER_PROTOCOL_VERSION, type AbilityId, type AbilityLoadout, type PlayerColor } from "@tennis-duel/game-protocol";

export type MatchSettings = {
  setsPerMatch: 1 | 3 | 5;
  gamesPerSet: 1 | 3 | 6;
};

export type MatchPlayerId = "player1" | "player2";

type LobbyErrorCode = "invalid_message" | "invalid_phase" | "host_only" | "players_not_ready" | "room_closed";

export const LOBBY_PROTOCOL_VERSION = MULTIPLAYER_PROTOCOL_VERSION;
export const LOBBY_DISPLAY_NAME_MAX_LENGTH = 24;

export type JoinOptions = {
  protocolVersion: typeof LOBBY_PROTOCOL_VERSION;
  displayName: string;
};
export type CreateOptions = JoinOptions & { matchSettings?: MatchSettings };

export function isJoinOptions(value: unknown): value is JoinOptions {
  return isRecord(value) &&
    hasOnlyKeys(value, ["protocolVersion", "displayName", "matchSettings"]) &&
    value.protocolVersion === LOBBY_PROTOCOL_VERSION &&
    typeof value.displayName === "string" &&
    value.displayName.trim() === value.displayName &&
    value.displayName.length > 0 &&
    value.displayName.length <= LOBBY_DISPLAY_NAME_MAX_LENGTH &&
    !/[\u0000-\u001f\u007f]/u.test(value.displayName) &&
    (!("matchSettings" in value) || isMatchSettings(value.matchSettings));
}

export function isCreateOptions(value: unknown): value is CreateOptions {
  return isJoinOptions(value);
}

export function isMatchSettings(value: unknown): value is MatchSettings {
  return isRecord(value) &&
    hasOnlyKeys(value, ["setsPerMatch", "gamesPerSet"]) &&
    (value.setsPerMatch === 1 || value.setsPerMatch === 3 || value.setsPerMatch === 5) &&
    (value.gamesPerSet === 1 || value.gamesPerSet === 3 || value.gamesPerSet === 6);
}

export function isReadyMessage(value: unknown): value is { ready: boolean } {
  return isRecord(value) && hasOnlyKeys(value, ["ready"]) && typeof value.ready === "boolean";
}

export function isStartMessage(value: unknown): boolean {
  return isRecord(value) && Object.keys(value).length === 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).every((key) => keys.includes(key));
}

export type LobbyPlayer = {
  id: MatchPlayerId;
  sessionId: string;
  displayName: string;
  color: PlayerColor;
  ready: boolean;
  abilities: AbilityLoadout;
};

export type LobbyPhase = "waiting" | "ready" | "in_progress" | "interrupted" | "completed" | "closed";

export type LobbySnapshot = {
  phase: LobbyPhase;
  settings: MatchSettings | null;
  players: LobbyPlayer[];
};

export type LobbyResult = { ok: true } | { ok: false; error: LobbyErrorCode };

const OK: LobbyResult = { ok: true };

/** Server-owned lobby rules. Session IDs come from the transport, never from message payloads. */
export class LobbySession {
  private phase: LobbyPhase = "waiting";
  private settings: MatchSettings | null = null;
  private readonly players: LobbyPlayer[] = [];

  getSnapshot(): LobbySnapshot {
    return {
      phase: this.phase,
      settings: this.settings,
      players: this.players.map((player) => ({ ...player })),
    };
  }

  addPlayer(sessionId: string, displayName: string): LobbyResult {
    if (
      this.phase === "closed" || this.phase === "in_progress" ||
      this.phase === "interrupted" || this.phase === "completed"
    ) {
      return this.error("invalid_phase");
    }
    if (this.players.some((player) => player.sessionId === sessionId)) return this.error("invalid_message");
    if (this.players.length >= 2) return this.error("room_closed");

    const id: MatchPlayerId = this.players.length === 0 ? "player1" : "player2";
    this.players.push({
      id,
      sessionId,
      displayName,
      color: id === "player1" ? "blue" : "red",
      ready: false,
      abilities: ["timeSlow", "curveShot", "recovery", "flashDash", "poisonShot"],
    });
    return OK;
  }

  setColor(sessionId: string, color: PlayerColor): LobbyResult {
    if (this.phase !== "waiting" && this.phase !== "ready") return this.error("invalid_phase");
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    if (!player) return this.error("invalid_message");
    if (player.color === color) return OK;
    player.color = color;
    this.players.forEach((candidate) => { candidate.ready = false; });
    this.phase = "waiting";
    return OK;
  }

  setSettings(sessionId: string, settings: MatchSettings): LobbyResult {
    if (this.phase !== "waiting" && this.phase !== "ready") return this.error("invalid_phase");
    if (this.players[0]?.sessionId !== sessionId) return this.error("host_only");
    this.settings = { ...settings };
    this.players.forEach((player) => { player.ready = false; });
    this.phase = "waiting";
    return OK;
  }

  setReady(sessionId: string, ready: boolean): LobbyResult {
    if (this.phase !== "waiting" && this.phase !== "ready") return this.error("invalid_phase");
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    if (!player) return this.error("invalid_message");
    if (!this.settings) return this.error("invalid_phase");
    player.ready = ready;
    this.phase = this.players.length === 2 && this.players.every((candidate) => candidate.ready)
      ? "ready"
      : "waiting";
    return OK;
  }

  setLoadout(sessionId: string, abilities: AbilityLoadout): LobbyResult {
    if (this.phase !== "waiting" && this.phase !== "ready") return this.error("invalid_phase");
    const player = this.players.find((candidate) => candidate.sessionId === sessionId);
    if (!player) return this.error("invalid_message");
    player.abilities = [...abilities];
    this.players.forEach((candidate) => { candidate.ready = false; });
    this.phase = "waiting";
    return OK;
  }

  start(sessionId: string): LobbyResult {
    if (this.players[0]?.sessionId !== sessionId) return this.error("host_only");
    if (this.phase !== "ready" || this.players.length !== 2) return this.error("players_not_ready");
    this.phase = "in_progress";
    return OK;
  }

  finish(): boolean {
    if (this.phase !== "in_progress") return false;
    this.phase = "completed";
    return true;
  }

  removePlayer(sessionId: string): "close" | "keep" {
    const index = this.players.findIndex((player) => player.sessionId === sessionId);
    if (index === -1) return "keep";
    if (index === 0 && this.phase !== "in_progress" && this.phase !== "completed") {
      this.phase = "closed";
      return "close";
    }

    const matchWasInProgress = this.phase === "in_progress";
    this.players.splice(index, 1);
    if (matchWasInProgress) {
      this.phase = "interrupted";
    } else if (this.phase !== "interrupted" && this.phase !== "completed") {
      this.players.forEach((player) => { player.ready = false; });
      this.phase = "waiting";
    }
    return "keep";
  }

  close(): void {
    this.phase = "closed";
  }

  private error(code: LobbyErrorCode): LobbyResult {
    return { ok: false, error: code };
  }
}
