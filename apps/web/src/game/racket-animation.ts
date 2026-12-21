import type { TrainingConfig } from "@tennis-duel/game-config";

type Vector3 = { x: number; y: number; z: number };
type RacketPose = { position: Vector3; rotation: Vector3 };
type SwingKind = "regular" | "smash" | "dive";

type RacketAnimationSettings = TrainingConfig["racket"]["animation"];

type RacketAnimationState = {
  chargeRatio?: number;
  swingProgress?: number;
  kind?: SwingKind;
  strokeSide?: "forehand" | "backhand";
  preparationBlend?: number;
  serveProgress?: number;
  contactTarget?: Vector3;
  /** A rendered ball supplies the actual contact point, even across the body. */
  trackBall?: boolean;
  diveProgress?: number;
};

export const serveTiming = { release: 0.32, contact: 0.88, duration: 1.35 } as const;

/** A raised guard keeps the grip by the hip and the strings visible beside the shoulder. */
export function calculateGuardedPose(settings: RacketAnimationSettings, state: RacketAnimationState) {
  const pose = calculateRacketPose(settings, state);
  const p = state.serveProgress ?? state.swingProgress;
  const guard = state.kind === "dive" ? 0 : p === undefined
    ? 1 - smoothstep(clamp01(state.chargeRatio ?? 0))
    : (state.serveProgress === undefined ? 1 - smoothstep(clamp01(state.chargeRatio ?? 0)) : 1) *
        (1 - smoothstep(clamp01(p / 0.24))) + smoothstep(clamp01((p - 0.78) / 0.22));
  return addPose(pose, {
    position: { x: 0.42 * guard, y: 0.37 * guard + (state.kind === "smash" ? 0.15 * clamp01(state.chargeRatio ?? 0) * (1 - smoothstep(clamp01((p ?? 0) * 2))) : 0), z: -0.26 * guard },
    rotation: { x: -0.36 * guard, y: 0, z: -0.31 * guard },
  });
}

export function calculateRacketPose(
  settings: RacketAnimationSettings,
  state: RacketAnimationState = {},
): RacketPose {
  if (state.serveProgress !== undefined) {
    const progress = clamp01(state.serveProgress);
    const keyframes: RacketPose[] = [
      settings.rest,
      {
        // Compact preparation: bring the racket close before loading the toss.
        position: { x: 0.48, y: 1.1, z: -0.32 },
        rotation: { x: -0.22, y: -0.06, z: -0.12 },
      },
      {
        // Trophy position with the hitting arm loaded, without circling the body.
        position: { x: 0.61, y: 1.89, z: -0.34 },
        rotation: { x: -0.42, y: 0.04, z: 0.08 },
      },
      {
        // Short racket drop behind the shoulder, the real serve's loading position.
        position: { x: 0.74, y: 1.47, z: -0.29 },
        rotation: { x: -0.67, y: 0.08, z: -0.12 },
      },
      {
        // Forward and upward acceleration meets the tossed ball above the shoulder.
        position: { x: 0.08, y: 2.32, z: -0.79 },
        rotation: { x: -0.38, y: 0.18, z: 0.32 },
      },
      {
        // Follow through across the body after contact, then recover to ready.
        position: { x: -0.22, y: 1.32, z: -0.72 },
        rotation: { x: -0.21, y: 0.12, z: 0.82 },
      },
      settings.rest,
    ];
    return samplePoseSpline(keyframes, [0, 0.14, 0.37, 0.51, serveTiming.contact / serveTiming.duration, 0.82, 1], progress);
  }

  if (state.kind === "dive") {
    const diveProgress = clamp01(state.diveProgress ?? 0);
    if (state.swingProgress === undefined) {
      return interpolatePose(settings.rest, settings.dive.followThrough, diveProgress);
    }

    const progress = clamp01(state.swingProgress);
    const divePose = progress <= 0.5
      ? interpolatePose(settings.dive.ready, settings.dive.contact, smoothstep(progress * 2))
      : progress <= 0.75
        ? interpolatePose(
            settings.dive.contact,
            settings.dive.followThrough,
            smoothstep((progress - 0.5) * 4),
          )
        : interpolatePose(settings.dive.followThrough, settings.dive.followThrough, 0);
    if (state.contactTarget) {
      const contactArc = Math.sin(progress * Math.PI);
      divePose.position.x +=
        (state.contactTarget.x - settings.dive.contact.position.x) * contactArc;
      divePose.position.y +=
        (state.contactTarget.y - settings.dive.contact.position.y) * contactArc;
      divePose.position.z +=
        (state.contactTarget.z - settings.dive.contact.position.z) * contactArc;
    }
    return divePose;
  }

  const chargeRatio = clamp01(state.chargeRatio ?? 0);
  const rest = settings.rest;
  const backswing = addPose(rest, settings.backswing);
  const contact = addPose(rest, settings.contact);
  const followThrough = addPose(rest, settings.followThrough);
  const chargedPose = interpolatePose(rest, backswing, smoothstep(chargeRatio));

  if (state.kind === "regular" && state.strokeSide) {
    const back = state.strokeSide === "backhand";
    const blend = clamp01(state.preparationBlend ?? Number(back));
    // The right hand crosses in front of the chest. Keep both strokes on one ready pose.
    const leftSetup = {
      position: { x: -0.72, y: 1.24, z: -0.63 },
      rotation: { x: -0.24, y: 0.32, z: 0.96 },
    };
    const setup = interpolatePose(backswing, leftSetup, blend);
    const start = interpolatePose(rest, setup, smoothstep(chargeRatio));
    if (state.swingProgress === undefined) return start;
    const target = state.contactTarget ?? { x: back ? -0.82 : 0.54, y: 1.1, z: -0.94 };
    // An assisted return on the opposite side still plays the requested stroke.
    const hit = state.trackBall ? target
      : { ...target, x: back ? Math.min(-0.48, target.x) : Math.max(0.18, target.x) };
    const height = Math.max(-0.6, Math.min(0.7, hit.y - 1.1));
    const sweep = back ? leftSetup : backswing;
    const low = {
      position: { x: sweep.position.x, y: 0.86 + height * 0.66, z: back ? -0.68 : -0.42 },
      rotation: { x: -0.36, y: back ? 0.28 : -0.18, z: back ? 1.12 : -0.83 },
    };
    const impact = {
      position: hit,
      rotation: { x: -0.56, y: back ? -0.34 : 0.34, z: (back ? 1 : -1) * (0.82 - height * 0.63) },
    };
    const finish = back
      ? { position: { x: 0.14, y: 1.73 + height * 0.35, z: -0.91 }, rotation: { x: -0.48, y: -0.26, z: 0.54 } }
      : { position: { x: -0.55, y: 1.54 + height * 0.35, z: -0.76 }, rotation: { x: -0.34, y: 0.19, z: 0.96 } };
    return samplePoseSpline([start, low, impact, finish, rest], [0, 0.27, 0.5, 0.76, 1], clamp01(state.swingProgress));
  }

  if (state.swingProgress === undefined) {
    if (state.kind === "smash") {
      chargedPose.position.y += settings.smashLiftMeters * chargeRatio;
      chargedPose.rotation.x += settings.smashRotation.x * chargeRatio;
      chargedPose.rotation.y += settings.smashRotation.y * chargeRatio;
      chargedPose.rotation.z += settings.smashRotation.z * chargeRatio;
    }
    return chargedPose;
  }

  const progress = clamp01(state.swingProgress);
  let pose: RacketPose;
  if (progress <= 0.5) {
    pose = interpolatePose(chargedPose, contact, smoothstep(progress * 2));
  } else if (progress <= 0.75) {
    pose = interpolatePose(contact, followThrough, smoothstep((progress - 0.5) * 4));
  } else {
    pose = interpolatePose(followThrough, rest, smoothstep((progress - 0.75) * 4));
  }

  if (state.contactTarget) {
    const contactArc = Math.sin(progress * Math.PI);
    pose.position.x += (state.contactTarget.x - contact.position.x) * contactArc;
    pose.position.y += (state.contactTarget.y - contact.position.y) * contactArc;
    pose.position.z += (state.contactTarget.z - contact.position.z) * contactArc;
    if (state.trackBall && state.kind === "smash") {
      // Roll the handle clear of the clay without changing the string plane.
      const low = smoothstep(clamp01((1.1 - state.contactTarget.y) / 0.7));
      pose.rotation.z += low * contactArc * 0.95;
    }
  }

  if (state.kind === "smash") {
    // Keep the charged pose continuous on release and return the racket to the
    // exact sensor contact position at mid-swing.
    const preparation = chargeRatio * (1 - smoothstep(clamp01(progress * 2)));
    pose.position.y += settings.smashLiftMeters * preparation;
    pose.rotation.x += settings.smashRotation.x * preparation;
    pose.rotation.y += settings.smashRotation.y * preparation;
    pose.rotation.z += settings.smashRotation.z * preparation;
  }

  return pose;
}

/** The practice partner uses a shorter handle and returns on its own clock. */
export function calculatePracticeReturn(settings: RacketAnimationSettings, progress: number, height: number) {
  const guard = calculateGuardedPose(settings, {});
  if (progress <= 0 || progress >= 1) return guard;
  const low = smoothstep(clamp01((1.12 - height) / 0.67));
  return samplePoseSpline([
    guard,
    { position: { x: 1.14, y: 1.15 - low * 0.32, z: -0.72 }, rotation: { x: -0.28, y: 0, z: -0.62 } },
    { position: { x: 0.8, y: height, z: -1.06 }, rotation: { x: -0.56, y: 0, z: -0.26 - 0.87 * low } },
    { position: { x: 0.53, y: 1.78, z: -1.02 }, rotation: { x: -0.22, y: 0, z: 0.14 } },
    guard,
  ], [0, 0.27, 0.5, 0.73, 1], progress);
}

function samplePoseSpline(poses: RacketPose[], times: number[], progress: number): RacketPose {
  let segment = times.findIndex((time, index) => index < times.length - 1 && progress <= times[index + 1]!);
  if (segment < 0) segment = times.length - 2;
  const from = poses[segment]!;
  const to = poses[segment + 1]!;
  const previous = poses[Math.max(0, segment - 1)]!;
  const next = poses[Math.min(poses.length - 1, segment + 2)]!;
  const startTime = times[segment]!;
  const endTime = times[segment + 1]!;
  const span = endTime - startTime;
  const tangentFromScale = segment === 0
    ? 0
    : span / (times[segment + 1]! - times[segment - 1]!);
  const tangentToScale = segment + 1 === poses.length - 1
    ? 0
    : span / (times[segment + 2]! - times[segment]!);
  const amount = clamp01((progress - startTime) / span);
  const position = {
    x: splineValue(previous.position.x, from.position.x, to.position.x, next.position.x, amount, tangentFromScale, tangentToScale),
    y: splineValue(previous.position.y, from.position.y, to.position.y, next.position.y, amount, tangentFromScale, tangentToScale),
    z: splineValue(previous.position.z, from.position.z, to.position.z, next.position.z, amount, tangentFromScale, tangentToScale),
  };
  const rotation = {
    x: splineValue(previous.rotation.x, from.rotation.x, to.rotation.x, next.rotation.x, amount, tangentFromScale, tangentToScale),
    y: splineValue(previous.rotation.y, from.rotation.y, to.rotation.y, next.rotation.y, amount, tangentFromScale, tangentToScale),
    z: splineValue(previous.rotation.z, from.rotation.z, to.rotation.z, next.rotation.z, amount, tangentFromScale, tangentToScale),
  };
  return { position, rotation };
}

function splineValue(previous: number, from: number, to: number, next: number, amount: number, tangentFromScale: number, tangentToScale: number) {
  const tangentFrom = (to - previous) * tangentFromScale;
  const tangentTo = (next - from) * tangentToScale;
  const t2 = amount * amount;
  const t3 = t2 * amount;
  return (2 * t3 - 3 * t2 + 1) * from +
    (t3 - 2 * t2 + amount) * tangentFrom +
    (-2 * t3 + 3 * t2) * to +
    (t3 - t2) * tangentTo;
}

function interpolatePose(from: RacketPose, to: RacketPose, amount: number): RacketPose {
  return {
    position: interpolateVector(from.position, to.position, amount),
    rotation: interpolateVector(from.rotation, to.rotation, amount),
  };
}

function addPose(base: RacketPose, offset: RacketPose): RacketPose {
  return {
    position: {
      x: base.position.x + offset.position.x,
      y: base.position.y + offset.position.y,
      z: base.position.z + offset.position.z,
    },
    rotation: {
      x: base.rotation.x + offset.rotation.x,
      y: base.rotation.y + offset.rotation.y,
      z: base.rotation.z + offset.rotation.z,
    },
  };
}

function interpolateVector(from: Vector3, to: Vector3, amount: number): Vector3 {
  return {
    x: from.x + (to.x - from.x) * amount,
    y: from.y + (to.y - from.y) * amount,
    z: from.z + (to.z - from.z) * amount,
  };
}

function smoothstep(value: number) {
  return value * value * (3 - 2 * value);
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}
