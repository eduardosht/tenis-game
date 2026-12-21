import { serveStance, trainingDefaults } from "@tennis-duel/game-config";
import * as THREE from "three";

/** Shared fixed camera framing used by training and online matches. */
export const GAMEPLAY_CAMERA = {
  // Low elevated broadcast angle: keep both baselines readable while giving
  // the local Bean the foreground scale seen in the approved reference.
  position: [0, 7.8, 25.5] as const,
  target: [0, 0.9, 2.4] as const,
  fov: 34,
} as const;

// Move the fixed framing back with the new starting line, leaving the
// same foreground clearance for the power bar throughout an online rally.
export const BASELINE_CAMERA_OFFSET = serveStance.z - trainingDefaults.player.start.z;

/** Position the camera behind the local player for either end of the court. */
export function applyGameplayCamera(camera: THREE.Camera, viewSign: 1 | -1, offset = 0): void {
  camera.position.set(
    GAMEPLAY_CAMERA.position[0],
    GAMEPLAY_CAMERA.position[1],
    (GAMEPLAY_CAMERA.position[2] + offset) * viewSign,
  );
  camera.lookAt(
    GAMEPLAY_CAMERA.target[0],
    GAMEPLAY_CAMERA.target[1],
    (GAMEPLAY_CAMERA.target[2] + offset) * viewSign,
  );
  camera.updateMatrixWorld();
}
