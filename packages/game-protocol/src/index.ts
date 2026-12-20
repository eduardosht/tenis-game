export type Vector2 = {
  x: number;
  z: number;
};

export const MULTIPLAYER_PROTOCOL_VERSION = 2 as const;
export const PROTOTYPE_DISPLAY_NAME_MAX_LENGTH = 24;

export type MatchPlayerId = "player1" | "player2";
export type PlayerColor = "blue" | "red";
export type SelectColorMessage = { color: PlayerColor };
export const ABILITY_IDS = ["curveShot", "timeSlow", "recovery", "flashDash", "poisonShot"] as const;
export type AbilityId = (typeof ABILITY_IDS)[number];
export type AbilitySlot = 0 | 1 | 2 | 3 | 4;
export type AbilityLoadout = [AbilityId, AbilityId, AbilityId, AbilityId, AbilityId];
export type MatchSettings = {
  setsPerMatch: 1 | 3 | 5;
  gamesPerSet: 1 | 3 | 6;
};

export type RoomJoinOptions = {
  protocolVersion: typeof MULTIPLAYER_PROTOCOL_VERSION;
  displayName: string;
};

export type RoomCreateOptions = RoomJoinOptions & {
  matchSettings?: MatchSettings;
};

export type ReadyMessage = { ready: boolean };
export type SelectLoadoutMessage = { abilities: AbilityLoadout };
export type SetMatchSettingsMessage = MatchSettings;
export type StartMatchMessage = Record<string, never>;

export type RoomError = {
  code:
    | "invalid_message"
    | "invalid_phase"
    | "host_only"
    | "players_not_ready"
    | "room_closed"
    | "stale_input"
    | "input_rate_limited"
    | "charge_expired";
};

export type InputAction =
  | "move"
  | "chargeStart"
  | "chargeRelease"
  | "chargeCancel"
  | "jump"
  | "dive"
  | "ability";

type SequencedInput = {
  seq: number;
  tick: number;
};

export type Input =
  | (SequencedInput & {
      action: "move";
      direction: Vector2;
      sprint: boolean;
      aim?: Vector2;
    })
  | (SequencedInput & { action: "chargeStart"; shotType: "regular" | "backhand" | "smash" })
  | (SequencedInput & { action: "chargeRelease" })
  | (SequencedInput & { action: "chargeCancel" })
  | (SequencedInput & { action: "jump" })
  | (SequencedInput & { action: "dive"; direction?: Vector2 })
  | (SequencedInput & { action: "ability"; slot: AbilitySlot });

export type Snapshot = {
  tick: number;
  phase: string;
  ball: {
    position: number[];
    velocity: number[];
  };
  players: {
    id: string;
    position: number[];
    animation: string;
  }[];
  score: {
    points: number[];
    games: number[];
    sets: number[];
  };
  effects: string[];
};

export type PrivateState = {
  ackSeq: number;
  stamina: number;
  position: Vector2;
  serverTick: number;
  cooldownMs: number[];
};

export const MESSAGE_TYPES = [
  "createRoom",
  "joinRoom",
  "selectLoadout",
  "selectColor",
  "ready",
  "start",
  "input",
  "snapshot",
  "patch",
  "privateState",
  "reconnect",
  "rematch",
  "abandon",
] as const;

export type MessageType = (typeof MESSAGE_TYPES)[number];

const INPUT_ACTIONS: readonly InputAction[] = [
  "move",
  "chargeStart",
  "chargeRelease",
  "chargeCancel",
  "jump",
  "dive",
  "ability",
];

const INPUT_KEYS = [
  "seq",
  "tick",
  "action",
  "direction",
  "aim",
  "slot",
  "sprint",
  "shotType",
] as const;

const ROOM_JOIN_KEYS = ["protocolVersion", "displayName"] as const;
const ROOM_CREATE_KEYS = [...ROOM_JOIN_KEYS, "matchSettings"] as const;

export function isMatchSettings(value: unknown): value is MatchSettings {
  if (!isRecord(value) || !hasOnlyKeys(value, ["setsPerMatch", "gamesPerSet"])) {
    return false;
  }

  return (value.setsPerMatch === 1 || value.setsPerMatch === 3 || value.setsPerMatch === 5) &&
    (value.gamesPerSet === 1 || value.gamesPerSet === 3 || value.gamesPerSet === 6);
}

function isValidDisplayName(value: unknown): value is string {
  return typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= PROTOTYPE_DISPLAY_NAME_MAX_LENGTH &&
    value === value.trim() &&
    !/[\u0000-\u001f\u007f]/u.test(value);
}

export function isRoomJoinOptions(value: unknown): value is RoomJoinOptions {
  return isRecord(value) &&
    hasOnlyKeys(value, ROOM_JOIN_KEYS) &&
    value.protocolVersion === MULTIPLAYER_PROTOCOL_VERSION &&
    isValidDisplayName(value.displayName);
}

export function isRoomCreateOptions(value: unknown): value is RoomCreateOptions {
  if (!isRecord(value) || !hasOnlyKeys(value, ROOM_CREATE_KEYS)) return false;
  if (!isRoomJoinOptions({ protocolVersion: value.protocolVersion, displayName: value.displayName })) {
    return false;
  }
  return !("matchSettings" in value) || isMatchSettings(value.matchSettings);
}

export function isReadyMessage(value: unknown): value is ReadyMessage {
  return isRecord(value) && hasOnlyKeys(value, ["ready"]) && typeof value.ready === "boolean";
}

export function isSelectLoadoutMessage(value: unknown): value is SelectLoadoutMessage {
  if (!isRecord(value)) return false;
  return hasOnlyKeys(value, ["abilities"]) && Array.isArray(value.abilities) &&
    value.abilities.length === ABILITY_IDS.length && value.abilities.every((id) => ABILITY_IDS.includes(id as AbilityId)) &&
    new Set(value.abilities).size === ABILITY_IDS.length;
}

export function isSelectColorMessage(value: unknown): value is SelectColorMessage {
  return isRecord(value) && hasOnlyKeys(value, ["color"]) &&
    (value.color === "blue" || value.color === "red");
}

export function isSetMatchSettingsMessage(value: unknown): value is SetMatchSettingsMessage {
  return isMatchSettings(value);
}

export function isStartMatchMessage(value: unknown): value is StartMatchMessage {
  return isRecord(value) && Object.keys(value).length === 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).every((key) => keys.includes(key));
}

function isFiniteVector2(value: unknown): value is Vector2 {
  if (!isRecord(value) || !hasOnlyKeys(value, ["x", "z"])) {
    return false;
  }

  return typeof value.x === "number" &&
    Number.isFinite(value.x) &&
    typeof value.z === "number" &&
    Number.isFinite(value.z);
}

function isMovementVector(value: unknown): value is Vector2 {
  return isFiniteVector2(value) &&
    value.x >= -1 && value.x <= 1 &&
    value.z >= -1 && value.z <= 1;
}

/** Validates the approved structural input contract; room state rules remain server-side. */
export function isInput(value: unknown): value is Input {
  if (!isRecord(value) || !hasOnlyKeys(value, INPUT_KEYS)) {
    return false;
  }

  if (
    typeof value.seq !== "number" ||
    !Number.isSafeInteger(value.seq) ||
    value.seq <= 0 ||
    typeof value.tick !== "number" ||
    !Number.isSafeInteger(value.tick) ||
    value.tick < 0 ||
    typeof value.action !== "string" ||
    !INPUT_ACTIONS.includes(value.action as InputAction)
  ) {
    return false;
  }

  if ("aim" in value && !isFiniteVector2(value.aim)) return false;

  switch (value.action as InputAction) {
    case "move":
      return hasOnlyKeys(value, ["seq", "tick", "action", "direction", "sprint", "aim"]) &&
        isMovementVector(value.direction) &&
        typeof value.sprint === "boolean";
    case "chargeStart":
      return hasOnlyKeys(value, ["seq", "tick", "action", "shotType"]) &&
        (value.shotType === "regular" || value.shotType === "backhand" || value.shotType === "smash");
    case "chargeRelease":
    case "chargeCancel":
    case "jump":
      return hasOnlyKeys(value, ["seq", "tick", "action"]);
    case "dive":
      return hasOnlyKeys(value, ["seq", "tick", "action", "direction"]) &&
        (!("direction" in value) || isMovementVector(value.direction));
    case "ability":
      return hasOnlyKeys(value, ["seq", "tick", "action", "slot"]) &&
        (value.slot === 0 || value.slot === 1 || value.slot === 2 || value.slot === 3 || value.slot === 4);
  }
}
