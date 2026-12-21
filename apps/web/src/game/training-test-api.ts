export type TrainingTestSnapshot = Readonly<{
  status: "initializing" | "ready" | "error";
  mode: "rally" | "serve" | "robot";
  robotReturns: number;
  robotVisible: boolean;
  robotGripDistance: number | null;
  robotPosition: Readonly<{ x: number; z: number }> | null;
  robotReturnTarget: Readonly<{ x: number; z: number }> | null;
  serveProgress: number | null;
  serveContacted: boolean;
  serveTarget: Readonly<{ x: number; z: number }> | null;
  error: string | null;
  countdown: number | null;
  player: Readonly<{ x: number; z: number }> | null;
  renderedPlayer: Readonly<{ x: number; z: number }> | null;
  racketPose: Readonly<{ x: number; y: number; z: number; rotationZ: number }> | null;
  racketVisual: Readonly<{
    visible: boolean;
    meshCount: number;
    lineSegmentCount: number;
    dimensions: Readonly<{ x: number; y: number; z: number }> | null;
  }> | null;
  racketGripDistance: number | null;
  camera: Readonly<{
    position: Readonly<{ x: number; y: number; z: number }>;
    target: Readonly<{ x: number; y: number; z: number }>;
    courtCornersVisible: boolean;
  }>;
  landing: Readonly<{ x: number; z: number; timeSeconds: number }> | null;
  landingMarkerVisible: boolean;
  charging: boolean;
  chargeKind: "regular" | "smash" | null;
  chargeRatio: number;
  ballTrailPointCount: number;
  swing: Readonly<{
    kind: "regular" | "smash" | "dive";
    strokeSide: "forehand" | "backhand";
    elapsed: number;
    chargeRatio: number;
    contactTargetWorld: Readonly<{ x: number; y: number; z: number }> | null;
  }> | null;
  keys: readonly string[];
  ballsLaunched: number;
  hits: number;
  errors: number;
  ball: Readonly<{ x: number; y: number; z: number }> | null;
  ballVelocity: Readonly<{ x: number; y: number; z: number }> | null;
  aim: Readonly<{ x: number; z: number }>;
  playerMotion: Readonly<{
    phase: "grounded" | "jumping" | "diving" | "recovering";
    height: number;
    stamina: number;
    diveDirection: Readonly<{ x: number; z: number }>;
    diveProgress: number;
  }> | null;
  playerRootRotationX: number | null;
  playerRootRotationY: number | null;
  characterVisual: Readonly<{
    visible: boolean;
    visibleMeshCount: number;
    intersectsViewport: boolean;
    projectedWidth: number;
    projectedHeight: number;
  }>;
  mascotParts: Readonly<{
    beanBodyVisible: boolean;
    faceRimVisible: boolean;
    facePanelVisible: boolean;
    headbandVisible: boolean;
    visibleShoeCount: number;
    visibleEyeCount: number;
    gripPalmVisible: boolean;
    visibleGripFingerCount: number;
  }>;
  characterMotion: Readonly<{
    leftFingerCurls: number[];
    support: "left" | "right" | null;
    leftShoe: Readonly<{ x: number; y: number; z: number }> | null;
    rightShoe: Readonly<{ x: number; y: number; z: number }> | null;
    leftLegRotationX: number | null;
    rightLegRotationX: number | null;
    leftLegRotationZ: number | null;
    rightLegRotationZ: number | null;
    leftKneeRotationX: number | null;
    rightKneeRotationX: number | null;
    leftArmRotationX: number | null;
    leftArmRotationZ: number | null;
    leftElbowRotationX: number | null;
    rightElbowPosition: Readonly<{ x: number; y: number; z: number }> | null;
    torsoRotationX: number | null;
    torsoRotationY: number | null;
    torsoRotationZ: number | null;
    torsoPositionX: number | null;
    racketLocalPosition: Readonly<{ x: number; y: number; z: number }> | null;
  }>;
  animationSettingsAvailable: boolean;
}>;

type TrainingTestApi = Readonly<{
  snapshot: () => TrainingTestSnapshot;
}>;

declare global {
  interface Window {
    __TENNIS_TRAINING_TEST__?: TrainingTestApi;
  }
}

/** Exposes read-only simulation state only on the Vite dev server with ?e2e=1. */
export function attachTrainingTestApi(
  readSnapshot: () => TrainingTestSnapshot,
): () => void {
  if (!import.meta.env.DEV || new URLSearchParams(window.location.search).get("e2e") !== "1") {
    return () => undefined;
  }

  const api: TrainingTestApi = { snapshot: readSnapshot };
  window.__TENNIS_TRAINING_TEST__ = api;

  return () => {
    if (window.__TENNIS_TRAINING_TEST__ === api) {
      delete window.__TENNIS_TRAINING_TEST__;
    }
  };
}
