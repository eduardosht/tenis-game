export type PlayerPosition = Readonly<{ x: number; z: number }>;

type PlayerSnapshot = Readonly<{
  serverTick: number;
  position: PlayerPosition;
  receivedAtMs: number;
}>;

const MAX_SNAPSHOTS = 4;
const SERVER_TICK_RATE = 60;
const MAX_EXTRAPOLATION_TICKS = 6;
const MAX_FRAME_ADVANCE_MS = MAX_EXTRAPOLATION_TICKS * 1_000 / SERVER_TICK_RATE;
const MAX_BUFFER_LAG_TICKS = 2;

/** Keeps a local 60 Hz playback clock so network jitter cannot rewind remote snapshots. */
export class OnlinePlayerInterpolator {
  private snapshots: PlayerSnapshot[] = [];
  private renderTick: number | undefined;
  private lastSampleAtMs: number | undefined;

  push(serverTick: number, position: PlayerPosition, receivedAtMs: number): boolean {
    if (!isValidSnapshot(serverTick, position, receivedAtMs)) return false;

    const latest = this.snapshots.at(-1);
    if (latest && serverTick < latest.serverTick) return false;

    const snapshot: PlayerSnapshot = {
      serverTick,
      position: { ...position },
      receivedAtMs,
    };
    if (latest && serverTick === latest.serverTick) {
      this.snapshots[this.snapshots.length - 1] = snapshot;
      return true;
    }

    this.snapshots.push(snapshot);
    if (this.snapshots.length > MAX_SNAPSHOTS) this.snapshots.shift();
    return true;
  }

  sample(nowMs: number, interpolationDelayTicks = 2): PlayerPosition | undefined {
    const latest = this.snapshots.at(-1);
    if (!latest) return undefined;
    if (!Number.isFinite(nowMs)) return { ...latest.position };

    const delayTicks = Math.max(0, Number.isFinite(interpolationDelayTicks) ? interpolationDelayTicks : 2);
    if (this.renderTick === undefined) {
      this.renderTick = latest.serverTick +
        Math.max(0, nowMs - latest.receivedAtMs) * SERVER_TICK_RATE / 1_000 - delayTicks;
    } else if (this.lastSampleAtMs !== undefined) {
      const elapsedMs = Math.min(MAX_FRAME_ADVANCE_MS, Math.max(0, nowMs - this.lastSampleAtMs));
      this.renderTick += elapsedMs * SERVER_TICK_RATE / 1_000;
    }
    this.lastSampleAtMs = nowMs;

    const first = this.snapshots[0];
    if (!first) return undefined;
    if (this.renderTick < first.serverTick - MAX_BUFFER_LAG_TICKS) {
      this.renderTick = Math.max(first.serverTick, latest.serverTick - delayTicks);
    }
    const targetTick = this.renderTick;
    if (targetTick <= first.serverTick) return { ...first.position };

    for (let index = 1; index < this.snapshots.length; index += 1) {
      const left = this.snapshots[index - 1];
      const right = this.snapshots[index];
      if (!left || !right || targetTick > right.serverTick) continue;
      const span = right.serverTick - left.serverTick;
      const ratio = span <= 0 ? 1 : (targetTick - left.serverTick) / span;
      return interpolatePosition(left.position, right.position, ratio);
    }

    const previous = this.snapshots.at(-2);
    if (!previous) return { ...latest.position };
    const span = latest.serverTick - previous.serverTick;
    if (span <= 0) return { ...latest.position };

    const extrapolationTicks = Math.min(
      MAX_EXTRAPOLATION_TICKS,
      Math.max(0, targetTick - latest.serverTick),
    );
    const xPerTick = (latest.position.x - previous.position.x) / span;
    const zPerTick = (latest.position.z - previous.position.z) / span;
    return {
      x: latest.position.x + xPerTick * extrapolationTicks,
      z: latest.position.z + zPerTick * extrapolationTicks,
    };
  }
}

function isValidSnapshot(serverTick: number, position: PlayerPosition, receivedAtMs: number): boolean {
  return Number.isSafeInteger(serverTick) && serverTick >= 0 &&
    Number.isFinite(position.x) && Number.isFinite(position.z) &&
    Number.isFinite(receivedAtMs) && receivedAtMs >= 0;
}

function interpolatePosition(left: PlayerPosition, right: PlayerPosition, ratio: number): PlayerPosition {
  const t = Math.max(0, Math.min(1, ratio));
  return {
    x: left.x + (right.x - left.x) * t,
    z: left.z + (right.z - left.z) * t,
  };
}
