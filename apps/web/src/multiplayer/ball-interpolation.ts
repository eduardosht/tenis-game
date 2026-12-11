export type BallSnapshot = Readonly<{
  active: boolean;
  serverTick: number;
  position: Readonly<{ x: number; y: number; z: number }>;
  velocity: Readonly<{ x: number; y: number; z: number }>;
}>;

export type BallPosition = Readonly<{ x: number; y: number; z: number }>;

type TimedBallSnapshot = Readonly<{
  snapshot: BallSnapshot;
  receivedAtMs: number;
}>;

const MAX_SNAPSHOTS = 4;
const SERVER_TICK_RATE = 60;
const MAX_EXTRAPOLATION_SECONDS = 0.1;

/** Smooths remote ball rendering while keeping the server as the physics authority. */
export class BallInterpolator {
  private snapshots: TimedBallSnapshot[] = [];

  push(snapshot: BallSnapshot, receivedAtMs: number): boolean {
    if (!isValidSnapshot(snapshot) || !Number.isFinite(receivedAtMs)) return false;
    const latest = this.snapshots.at(-1)?.snapshot;
    if (latest && snapshot.serverTick <= latest.serverTick) return false;

    if (latest && latest.active !== snapshot.active) this.snapshots = [];
    this.snapshots.push({ snapshot: cloneSnapshot(snapshot), receivedAtMs });
    if (this.snapshots.length > MAX_SNAPSHOTS) this.snapshots.shift();
    return true;
  }

  getLatest(): BallSnapshot | undefined {
    const snapshot = this.snapshots.at(-1)?.snapshot;
    return snapshot ? cloneSnapshot(snapshot) : undefined;
  }

  sample(nowMs: number, interpolationDelayTicks = 2, gravityY = -9.81): BallPosition | undefined {
    const latest = this.snapshots.at(-1);
    if (!latest) return undefined;

    const targetTick = latest.snapshot.serverTick +
      Math.max(0, nowMs - latest.receivedAtMs) * SERVER_TICK_RATE / 1_000 - interpolationDelayTicks;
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

    const elapsedTicks = Math.min(
      MAX_EXTRAPOLATION_SECONDS * SERVER_TICK_RATE,
      Math.max(0, targetTick - latest.snapshot.serverTick),
    );
    const elapsedSeconds = elapsedTicks / SERVER_TICK_RATE;
    return {
      x: latest.snapshot.position.x + latest.snapshot.velocity.x * elapsedSeconds,
      y: latest.snapshot.position.y + latest.snapshot.velocity.y * elapsedSeconds +
        0.5 * gravityY * elapsedSeconds * elapsedSeconds,
      z: latest.snapshot.position.z + latest.snapshot.velocity.z * elapsedSeconds,
    };
  }
}

function isValidSnapshot(snapshot: BallSnapshot): boolean {
  return typeof snapshot.active === "boolean" && Number.isSafeInteger(snapshot.serverTick) &&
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
