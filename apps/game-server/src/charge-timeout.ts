/** A charge may remain full briefly, but cannot stay armed indefinitely if a client loses focus. */
export function hasChargeTimedOut(startedAtMs: number, nowMs: number, timeoutMs: number): boolean {
  if (!Number.isFinite(startedAtMs) || !Number.isFinite(nowMs) ||
      !Number.isFinite(timeoutMs) || startedAtMs < 0 || nowMs < startedAtMs || timeoutMs < 0) {
    return false;
  }
  return nowMs - startedAtMs > timeoutMs;
}
