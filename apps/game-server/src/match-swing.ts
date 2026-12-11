import {
  classifyHitTiming,
  type HitQuality,
  type HitTimingSettings,
} from "@tennis-duel/game-core";

export type SwingContactResolution =
  | { kind: "waiting" }
  | { kind: "contact"; quality: Exclude<HitQuality, "Miss"> }
  | { kind: "miss" };

/** Converts a contact fraction inside the current server step to swing elapsed time. */
export function getContactElapsedSeconds(
  elapsedAtStepEndSeconds: number,
  stepFraction: number,
  stepDurationSeconds: number,
): number | null {
  if (
    !Number.isFinite(elapsedAtStepEndSeconds) || elapsedAtStepEndSeconds < 0 ||
    !Number.isFinite(stepFraction) || stepFraction < 0 || stepFraction > 1 ||
    !Number.isFinite(stepDurationSeconds) || stepDurationSeconds < 0
  ) return null;

  return Math.max(0, elapsedAtStepEndSeconds - (1 - stepFraction) * stepDurationSeconds);
}

/** Resolves a server-observed swing window without trusting a client timing claim. */
export function resolveSwingContact(
  elapsedSeconds: number,
  canContact: boolean,
  settings: HitTimingSettings,
): SwingContactResolution {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) return { kind: "miss" };

  const firstContactSeconds = Math.max(0, settings.idealContactSeconds - settings.goodWindowSeconds);
  const latestContactSeconds = settings.idealContactSeconds + settings.goodWindowSeconds;
  if (elapsedSeconds > latestContactSeconds) return { kind: "miss" };
  if (!canContact || elapsedSeconds < firstContactSeconds) return { kind: "waiting" };

  const quality = classifyHitTiming(elapsedSeconds, settings);
  return quality === "Miss" ? { kind: "miss" } : { kind: "contact", quality };
}
