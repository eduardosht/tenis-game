import { predictBallLanding, type LandingPrediction, type Vector3 } from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";

const halfWidth = trainingDefaults.court.singlesWidth / 2;
const halfLength = trainingDefaults.court.length / 2;

/** Predicts the next in-bounds landing for visual feedback only; the server decides the point. */
export function predictOnlineBallLanding(
  position: Vector3,
  velocity: Vector3,
): LandingPrediction | null {
  const landing = predictBallLanding(
    position,
    velocity,
    trainingDefaults.physics.gravity.y,
    trainingDefaults.ball.radius,
  );
  if (!landing) return null;
  if (Math.abs(landing.x) > halfWidth || Math.abs(landing.z) > halfLength) return null;
  return landing;
}
