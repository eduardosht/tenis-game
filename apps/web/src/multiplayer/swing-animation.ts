export function getSwingAnimationProgress(
  swingStartTick: number,
  sampledServerTick: number,
  elapsedSinceSampleMs: number,
  durationTicks: number,
  ticksPerSecond = 60,
): number {
  if (
    !Number.isSafeInteger(swingStartTick) || swingStartTick < 0 ||
    !Number.isSafeInteger(sampledServerTick) || sampledServerTick < 0 ||
    !Number.isFinite(elapsedSinceSampleMs) || elapsedSinceSampleMs < 0 ||
    !Number.isFinite(durationTicks) || durationTicks <= 0 ||
    !Number.isFinite(ticksPerSecond) || ticksPerSecond <= 0
  ) return 0;

  const estimatedServerTick = sampledServerTick + elapsedSinceSampleMs * ticksPerSecond / 1_000;
  return Math.min(1, Math.max(0, (estimatedServerTick - swingStartTick) / durationTicks));
}
