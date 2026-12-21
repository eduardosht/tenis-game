export type BallSnapshot = Readonly<{
  active: boolean;
  serverTick: number;
  position: Readonly<{ x: number; y: number; z: number }>;
  timeScale?: number;
  velocity: Readonly<{ x: number; y: number; z: number }>;
}>;

export type BallPosition = Readonly<{ x: number; y: number; z: number }>;

type TimedBallSnapshot = Readonly<{
  snapshot: BallSnapshot;
  receivedAtMs: number;
}>;

export const BALL_DELAY_TICKS = 2;
const MAX_SNAPSHOTS = 4;
const SERVER_TICK_RATE = 60;
const MAX_EXTRAPOLATION_SECONDS = 0.1;

/** Smooths remote ball rendering while keeping the server as the physics authority. */
export class BallInterpolator {
  private renderTick = 0;
  private snapshots: TimedBallSnapshot[] = [];

  push(snapshot: BallSnapshot, receivedAtMs: number): boolean {
    if (!isValidSnapshot(snapshot) || !Number.isFinite(receivedAtMs)) return false;
    const latest = this.snapshots.at(-1)?.snapshot;
    if (latest && snapshot.serverTick <= latest.serverTick) return false;

    if (latest && (latest.active !== snapshot.active || snapshot.serverTick - latest.serverTick > 12)) {
      this.snapshots = [];
      this.renderTick = 0;
    }
    this.snapshots.push({ snapshot: cloneSnapshot(snapshot), receivedAtMs });
    if (this.snapshots.length > MAX_SNAPSHOTS) this.snapshots.shift();
    return true;
  }

  isStale(nowMs: number): boolean {
    const last = this.snapshots.at(-1);
    return !!last?.snapshot.active && nowMs - last.receivedAtMs > 180;
  }

  getLatest(): BallSnapshot | undefined {
    const snapshot = this.snapshots.at(-1)?.snapshot;
    return snapshot ? cloneSnapshot(snapshot) : undefined;
  }

  sample(nowMs: number, interpolationDelayTicks = BALL_DELAY_TICKS, gravityY = -9.81): BallPosition | undefined {
    const latest = this.snapshots.at(-1);
    if (!latest) return undefined;

    if (!latest.snapshot.active) return latest.snapshot.position;
    const estimatedTick = latest.snapshot.serverTick +
      Math.max(0, nowMs - latest.receivedAtMs) * SERVER_TICK_RATE / 1_000 - interpolationDelayTicks;
    // Late packets can move the estimated clock back. Keep the displayed
    // flight monotonic, but never predict beyond the bounded horizon.
    const targetTick = Math.max(this.renderTick, Math.min(
      estimatedTick, latest.snapshot.serverTick + MAX_EXTRAPOLATION_SECONDS * SERVER_TICK_RATE,
    ));
    this.renderTick = targetTick;
    const first = this.snapshots[0];
    if (!first) return undefined;
    if (targetTick <= first.snapshot.serverTick) return { ...first.snapshot.position };

    for (let index = 1; index < this.snapshots.length; index += 1) {
      const right = this.snapshots[index];
      const left = this.snapshots[index - 1];
      if (!left || !right) continue;
      if (targetTick <= right.snapshot.serverTick) {
        const span = right.snapshot.serverTick - left.snapshot.serverTick;
        const ratio = span <= 0 ? 1 : (targetTick - left.snapshot.serverTick) / span;
        return interpolatePosition(left.snapshot.position, right.snapshot.position, ratio);
      }
    }

    const elapsedSeconds = (targetTick - latest.snapshot.serverTick) / SERVER_TICK_RATE *
      (latest.snapshot.timeScale ?? 1);
    return {
      x: latest.snapshot.position.x + latest.snapshot.velocity.x * elapsedSeconds,
      y: Math.max(0, latest.snapshot.position.y + latest.snapshot.velocity.y * elapsedSeconds +
        0.5 * gravityY * elapsedSeconds * elapsedSeconds),
      z: latest.snapshot.position.z + latest.snapshot.velocity.z * elapsedSeconds,
    };
  }
}

function isValidSnapshot(snapshot: BallSnapshot): boolean {
  return (snapshot.timeScale === undefined || (snapshot.timeScale > 0 && snapshot.timeScale <= 1)) &&
    typeof snapshot.active === "boolean" && Number.isSafeInteger(snapshot.serverTick) &&
    snapshot.serverTick >= 0 && isFiniteVector(snapshot.position) && isFiniteVector(snapshot.velocity);
}

function isFiniteVector(value: BallPosition): boolean {
  return Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);
}

function cloneSnapshot(snapshot: BallSnapshot): BallSnapshot {
  return {
    ...snapshot,
    position: { ...snapshot.position },
    velocity: { ...snapshot.velocity },
  };
}

function interpolatePosition(left: BallPosition, right: BallPosition, ratio: number): BallPosition {
  const t = Math.max(0, Math.min(1, ratio));
  return {
    x: left.x + (right.x - left.x) * t,
    y: left.y + (right.y - left.y) * t,
    z: left.z + (right.z - left.z) * t,
  };
}
