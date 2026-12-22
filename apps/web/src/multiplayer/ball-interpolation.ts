import { predictBallLanding } from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";

export type BallSnapshot = Readonly<{
  active: boolean;
  event?: string;
  curved?: boolean;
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
const MAX_SNAPSHOTS = 10;
const SERVER_TICK_RATE = 60;
const SHORT_HORIZON = 0.1;
const FLIGHT_HORIZON = 0.65;
const NET_HALF_DEPTH = 0.04;

function horizon(ball: BallSnapshot): number {
  return !ball.curved && (ball.event === "flying" || ball.event === "bounce")
    ? FLIGHT_HORIZON : SHORT_HORIZON;
}

// Continue only the current arc. The server must confirm every impact, turn
// and score. A curve's lateral speed changes, so its tangent is short-lived.
function flightSeconds(ball: BallSnapshot, elapsed: number, gravity: number): number {
  const { position, velocity, timeScale = 1 } = ball;
  if (ball.event !== "flying" && ball.event !== "bounce") return elapsed * timeScale;
  const { court, ball: { radius } } = trainingDefaults;
  let seconds = elapsed * timeScale;
  if (position.z * velocity.z < 0) {
    const speed = Math.abs(velocity.z);
    const depth = radius + NET_HALF_DEPTH;
    const entry = Math.max(0, (Math.abs(position.z) - depth) / speed);
    const exit = (Math.abs(position.z) + depth) / speed;
    const height = (t: number) => position.y + velocity.y * t + 0.5 * gravity * t * t;
    if (Math.min(height(entry), height(exit)) <= court.netHeight + radius) seconds = Math.min(seconds, entry);
  }
  if (position.y + velocity.y * seconds + 0.5 * gravity * seconds * seconds < radius) {
    return predictBallLanding(position, velocity, gravity, radius)?.timeSeconds ?? 0;
  }
  return seconds;
}

/** Smooths remote ball rendering while keeping the server as the physics authority. */
export class BallInterpolator {
  private renderTick = 0;
  private lastSampleMs?: number;
  private snapshots: TimedBallSnapshot[] = [];

  push(snapshot: BallSnapshot, receivedAtMs: number): boolean {
    if (!isValidSnapshot(snapshot) || !Number.isFinite(receivedAtMs)) return false;
    const latest = this.snapshots.at(-1)?.snapshot;
    if (latest && snapshot.serverTick <= latest.serverTick) return false;

    const sameArc = latest && snapshot.active && latest.active &&
      latest.event === snapshot.event && latest.velocity.z * snapshot.velocity.z > 0 &&
      latest.timeScale === snapshot.timeScale && horizon(snapshot) === FLIGHT_HORIZON;
    if (latest && (latest.active !== snapshot.active || snapshot.serverTick - latest.serverTick > 12)) {
      // A queued patch can still be behind the ball already on screen.
      // Drop old samples, but don't rewind a confirmed continuation.
      this.snapshots = [];
      if (!sameArc || this.renderTick < snapshot.serverTick) {
        this.renderTick = 0;
        this.lastSampleMs = undefined;
      }
    } else if (latest && this.renderTick > snapshot.serverTick &&
        (latest.velocity.z * snapshot.velocity.z < 0 || latest.event !== snapshot.event ||
         latest.timeScale !== snapshot.timeScale || latest.curved !== snapshot.curved)) {
      // Never carry speculative time over a confirmed change of trajectory.
      this.renderTick = snapshot.serverTick;
      this.lastSampleMs = undefined;
    }
    this.snapshots.push({ snapshot: cloneSnapshot(snapshot), receivedAtMs });
    if (this.snapshots.length > MAX_SNAPSHOTS) this.snapshots.shift();
    return true;
  }

  isStale(nowMs: number): boolean {
    const last = this.snapshots.at(-1);
    return !!last?.snapshot.active && nowMs - last.receivedAtMs > 180;
  }

  sample(nowMs: number, interpolationDelayTicks = BALL_DELAY_TICKS, gravityY = -9.81): BallPosition | undefined {
    const latest = this.snapshots.at(-1);
    if (!latest) return undefined;

    if (!latest.snapshot.active) return latest.snapshot.position;
    const estimatedTick = latest.snapshot.serverTick +
      Math.max(0, nowMs - latest.receivedAtMs) * SERVER_TICK_RATE / 1_000 - interpolationDelayTicks;
    // Advance at display cadence. Absorb jitter in the packet clock gradually
    // instead of stopping on late updates and jumping on the next burst.
    const dt = this.lastSampleMs === undefined ? undefined : Math.max(0, nowMs - this.lastSampleMs) / 1_000;
    this.lastSampleMs = nowMs;
    let adjusted = estimatedTick;
    if (dt !== undefined && dt < 0.2) {
      const step = dt * SERVER_TICK_RATE;
      const drift = estimatedTick - (this.renderTick + step);
      adjusted = this.renderTick + step + Math.max(-step * 0.2, Math.min(step * 0.2, drift * 0.1));
    }
    const targetTick = Math.max(this.renderTick, Math.min(adjusted,
      latest.snapshot.serverTick + horizon(latest.snapshot) * SERVER_TICK_RATE));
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

    const elapsedSeconds = flightSeconds(latest.snapshot, (targetTick - latest.snapshot.serverTick) / SERVER_TICK_RATE, gravityY);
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
