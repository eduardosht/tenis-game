import { trainingDefaults } from "@tennis-duel/game-config";
import type { Vector2 } from "@tennis-duel/game-core";

const halfSinglesWidth = trainingDefaults.court.singlesWidth / 2;
const halfCourtLength = trainingDefaults.court.length / 2;
const netClearance = trainingDefaults.court.netClearance;

/** Validates a player-local target in the opponent's singles court. */
export function isAimWithinOpponentCourt(aim: Vector2): boolean {
  return Number.isFinite(aim.x) && Number.isFinite(aim.z) &&
    aim.x >= -halfSinglesWidth && aim.x <= halfSinglesWidth &&
    aim.z >= -halfCourtLength && aim.z <= -netClearance;
}
