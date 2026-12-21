import { trainingDefaults } from "@tennis-duel/game-config";

const halfWidth = trainingDefaults.court.singlesWidth / 2;
const halfLength = trainingDefaults.court.length / 2;

// The server fixes the target when it launches the shot. Never extrapolate
// this marker from the interpolated position or an in-flight curve.
export function hasOnlineLanding(ball: {
  active: boolean; event: string; landingX: number; landingZ: number;
}): boolean {
  return ball.active && ball.event === "flying" && Math.abs(ball.landingX) <= halfWidth &&
    Math.abs(ball.landingZ) > 0 && Math.abs(ball.landingZ) <= halfLength;
}
