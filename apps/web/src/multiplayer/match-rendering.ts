import { Frustum, Matrix4, PerspectiveCamera, Sphere } from "three";
import { applyGameplayCamera, BASELINE_CAMERA_OFFSET, GAMEPLAY_CAMERA } from "../game/gameplay-camera";

// The stadium crowd is instanced. Three cannot cull individual seats, but
// the online camera is fixed, so we only need this test on aspect changes.
export function visibleSeats(aspect: number) {
  const camera = new PerspectiveCamera(GAMEPLAY_CAMERA.fov, aspect, 0.1, 100);
  applyGameplayCamera(camera, 1, BASELINE_CAMERA_OFFSET);
  const frustum = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  const bounds = new Sphere();
  bounds.radius = 1.15; // Include raised arms and leaning spectators.
  return ({ x, y, z }: { x: number; y: number; z: number }) => {
    bounds.center.set(x, y + 0.65, z);
    return frustum.intersectsSphere(bounds);
  };
}

// Lower detail after sustained slow frames. Long pauses and background tabs
// are not GPU measurements. Require a longer stable period before restoring.
export function createQualityMonitor() {
  let elapsed = 0, frames = 0, recovery = 0, compact = false;
  return (delta: number, hidden: boolean) => {
    if (hidden || delta > 1) {
      elapsed = frames = recovery = 0;
      return compact;
    }
    frames++;
    elapsed += delta;
    if (elapsed >= 2) {
      const fps = frames / elapsed;
      recovery = compact && fps >= 55 ? recovery + 1 : 0;
      if (fps < 42) compact = true;
      if (recovery >= 6) compact = false;
      elapsed = frames = 0;
    }
    return compact;
  };
}
