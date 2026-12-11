import type { TrainingConfig } from "@tennis-duel/game-config";

type Vector3 = { x: number; y: number; z: number };
type RacketPose = { position: Vector3; rotation: Vector3 };
type SwingKind = "regular" | "smash" | "dive";

type RacketAnimationSettings = TrainingConfig["racket"]["animation"];

type RacketAnimationState = {
  chargeRatio?: number;
  swingProgress?: number;
  kind?: SwingKind;
  contactTarget?: Vector3;
  diveProgress?: number;
};

export function calculateRacketPose(
  settings: RacketAnimationSettings,
  state: RacketAnimationState = {},
): RacketPose {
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
        : settings.dive.followThrough;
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
  const backswing = addPose(settings.rest, settings.backswing);
  const contact = addPose(settings.rest, settings.contact);
  const followThrough = addPose(settings.rest, settings.followThrough);
  const chargedPose = interpolatePose(settings.rest, backswing, smoothstep(chargeRatio));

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
    pose = interpolatePose(followThrough, settings.rest, smoothstep((progress - 0.75) * 4));
  }

  if (state.contactTarget) {
    const contactArc = Math.sin(progress * Math.PI);
    pose.position.x += (state.contactTarget.x - contact.position.x) * contactArc;
    pose.position.y += (state.contactTarget.y - contact.position.y) * contactArc;
    pose.position.z += (state.contactTarget.z - contact.position.z) * contactArc;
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
