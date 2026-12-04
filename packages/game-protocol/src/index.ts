export type Vector2 = {
  x: number;
  z: number;
};

export type InputAction =
  | "move"
  | "chargeStart"
  | "chargeRelease"
  | "smash"
  | "jump"
  | "dive"
  | "ability";

export type Input = {
  seq: number;
  tick: number;
  action: InputAction;
  direction?: Vector2;
  aim?: Vector2;
  slot?: 0 | 1 | 2;
  sprint?: boolean;
};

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
  energy: number;
  cooldownMs: number[];
};

export const MESSAGE_TYPES = [
  "createRoom",
  "joinRoom",
  "selectLoadout",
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
  "smash",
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
] as const;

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

/** Structural validation for the documented input payload; protocol limits remain TBD. */
export function isInput(value: unknown): value is Input {
  if (!isRecord(value) || !hasOnlyKeys(value, INPUT_KEYS)) {
    return false;
  }

  if (
    typeof value.seq !== "number" ||
    !Number.isFinite(value.seq) ||
    typeof value.tick !== "number" ||
    !Number.isFinite(value.tick) ||
    typeof value.action !== "string" ||
    !INPUT_ACTIONS.includes(value.action as InputAction)
  ) {
    return false;
  }

  if ("direction" in value && !isFiniteVector2(value.direction)) {
    return false;
  }

  if ("aim" in value && !isFiniteVector2(value.aim)) {
    return false;
  }

  if ("slot" in value && value.slot !== 0 && value.slot !== 1 && value.slot !== 2) {
    return false;
  }

  return !("sprint" in value) || typeof value.sprint === "boolean";
}
