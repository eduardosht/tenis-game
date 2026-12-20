import type { InputAction } from "@tennis-duel/game-protocol";

export type GameplayInputPolicyResult =
  | { allowed: true }
  | { allowed: false; error: "invalid_phase" | "unsupported_action" };

const SUPPORTED_GAMEPLAY_ACTIONS = new Set<InputAction>([
  "move",
  "jump",
  "chargeStart",
  "chargeRelease",
  "chargeCancel",
  "ability",
]);

/** Keeps the first online gameplay slice explicit about supported actions and match phases. */
export function checkGameplayInputPolicy(
  action: InputAction,
  roomPhase: string,
  scorePhase: string | undefined,
): GameplayInputPolicyResult {
  if (!SUPPORTED_GAMEPLAY_ACTIONS.has(action)) {
    return { allowed: false, error: "unsupported_action" };
  }
  if (roomPhase !== "in_progress") {
    return { allowed: false, error: "invalid_phase" };
  }

  // Movement remains available during point breaks; an in-progress charge can always be cancelled.
  if (action === "chargeCancel") return { allowed: true };
  if (action === "ability") return scorePhase === "playing" || scorePhase === "between-points" ||
    scorePhase === "between-games" || scorePhase === "between-sets"
    ? { allowed: true }
    : { allowed: false, error: "invalid_phase" };
  if (action === "move") {
    return scorePhase === "playing" || scorePhase === "between-points" ||
      scorePhase === "between-games" || scorePhase === "between-sets"
      ? { allowed: true }
      : { allowed: false, error: "invalid_phase" };
  }
  if (action === "jump" && scorePhase !== "playing") {
    return { allowed: false, error: "invalid_phase" };
  }
  if (scorePhase !== "playing") return { allowed: false, error: "invalid_phase" };

  return { allowed: true };
}
