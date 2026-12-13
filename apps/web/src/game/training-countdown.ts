export function getRemainingCountdownSeconds(
  durationSeconds: number,
  startedAtMilliseconds: number,
  nowMilliseconds: number,
): number {
  const elapsedSeconds = Math.max(0, nowMilliseconds - startedAtMilliseconds) / 1000;
  return Math.max(0, durationSeconds - elapsedSeconds);
}
