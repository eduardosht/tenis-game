/** Returns whether a server-tick based swing animation has reached its configured end. */
export function isSwingAnimationExpired(
  startedAtTick: number,
  currentTick: number,
  durationTicks: number,
): boolean {
  return Number.isSafeInteger(startedAtTick) && startedAtTick >= 0 &&
    Number.isSafeInteger(currentTick) && currentTick >= startedAtTick &&
    Number.isSafeInteger(durationTicks) && durationTicks > 0 &&
    currentTick - startedAtTick >= durationTicks;
}
