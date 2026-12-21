import { assistedReach, serveStance, trainingDefaults } from "@tennis-duel/game-config";
import { MathUtils, Vector3 } from "three";
import { BALL_DELAY_TICKS, type BallPosition } from "./ball-interpolation";

type MatchBall = BallPosition & {
  active: boolean; vx: number; vy: number; vz: number; serverTick: number;
};
type Stroke = "regular" | "backhand" | "smash";
type StrokeSample = {
  type: Stroke | "";
  charge: number;
  serveSide: string;
  start: number;
  progress: number;
  duration: number;
  delta: number;
  ball: MatchBall;
  rendered: BallPosition | undefined;
  origin: BallPosition;
  facing: number;
  viewSign: number;
};

const { clamp } = MathUtils;
const { racket, physics, court } = trainingDefaults;
export const ONLINE_BALL_RADIUS = 0.14;
const TICKS_PER_SECOND = 60;
const MIN_HEAD_HEIGHT = 0.39; // Clearance for the tilted rim and thumb on low shots.
const MIN_DEPTH = assistedReach.minZ - ONLINE_BALL_RADIUS * 2;

function aim(target: Vector3, sample: StrokeSample, point?: BallPosition) {
  const { ball, origin, facing, viewSign, duration, start } = sample;
  // Project only during preparation. Contact uses the scene coordinates,
  // including the local prediction or the opponent's interpolated position.
  const seconds = Math.max(0, duration / 2 - (ball.serverTick - start)) / TICKS_PER_SECOND;
  const x = point?.x ?? (ball.x + ball.vx * seconds) * viewSign;
  const y = point?.y ?? ball.y + ball.vy * seconds + physics.gravity.y * seconds ** 2 / 2;
  const z = point?.z ?? (ball.z + ball.vz * seconds) * viewSign;
  const lift = Math.max(0, MIN_HEAD_HEIGHT - y);
  const setback = ONLINE_BALL_RADIUS * 0.65 - lift * 0.6;
  // Keep the wind-up on the requested side until the server sends the return.
  const lateral = (x - origin.x) * facing;
  const crossing = sample.type === "backhand" ? lateral > 0 : lateral < 0;
  target.set(
    clamp(!point && crossing ? 0 : lateral, assistedReach.minX, assistedReach.maxX),
    Math.min(y + lift - origin.y, assistedReach.maxY),
    clamp((z - origin.z) * facing + setback, point ? MIN_DEPTH : racket.contactReach.minZ, racket.contactReach.maxZ),
  );
}

// The server can clear the swing in the very patch that reverses the ball.
// Keep only the visual pose alive. A new swing always takes precedence.
export function createOnlineStroke() {
  const target = new Vector3();
  let start = -1;
  let type: Stroke = "regular";
  let charge = 0;
  let incoming = false;
  let age = 0;
  let reversal: number | undefined;
  let progress = 1;
  let recovery = 0;

  return (sample: StrokeSample) => {
    const { ball, rendered, duration, facing, viewSign } = sample;
    const sign = viewSign * facing;
    const step = sample.delta * TICKS_PER_SECOND;
    const depth = rendered ? (rendered.z - sample.origin.z) * facing : 0;
    if (sample.type && sample.start !== start) {
      start = sample.start;
      type = sample.type;
      charge = sample.charge;
      incoming = ball.active && ball.vz * sign > 0;
      age = 0;
      reversal = undefined;
      progress = 0;
      recovery = 0;
      // The inactive ball is parked below the court during serve preparation.
      const launchX = court.singlesWidth / 4 * (sample.serveSide === "deuce" ? 1 : -1);
      target.set(clamp(launchX - sample.origin.x * facing, assistedReach.minX, assistedReach.maxX), serveStance.contact.y, serveStance.contact.z);
    } else {
      if (progress >= 1) return undefined;
      age += step;
    }

    if (recovery > 0) {
      progress = Math.min(1, progress + 0.5 * step / recovery);
    } else {
      const elapsed = sample.progress * duration;
      const sinceStart = ball.serverTick - start;
      // Bound the wait both in snapshot time and in local time (lost updates).
      const deadline = duration + BALL_DELAY_TICKS * 2;
      const expired = sinceStart > deadline || age > deadline + BALL_DELAY_TICKS;
      const outgoing = ball.active && ball.vz * sign < 0 && sinceStart >= 0;
      if (outgoing && !expired) {
        reversal ??= age;
        // A serve is visible immediately. For a return, allow the displayed
        // ball to catch up, without waiting until it has left the strings.
        const wait = age - reversal;
        const lead = rendered ? (rendered.z - ball.z * viewSign) * facing : 0;
        const recedingAtLimit = depth <= assistedReach.minZ && lead > 0;
        const delay = lead < -ONLINE_BALL_RADIUS ? BALL_DELAY_TICKS : BALL_DELAY_TICKS / 2;
        if (rendered) aim(target, sample, rendered);
        const caughtUp = wait > 0 && wait + step / 2 >= delay;
        if (rendered && (!incoming || recedingAtLimit || caughtUp)) {
          progress = 0.5;
          recovery = clamp(duration - elapsed, duration * 0.4, duration / 2);
        }
      } else if (expired || !sample.type || (incoming && !ball.active)) {
        // No reversal. Let the missed swing pass without following the ball.
        recovery = duration * 0.4;
      } else if (incoming) {
        aim(target, sample);
      }

      if (!recovery) {
        // Ease into the last part of the approach, reserving the apex for
        // the actual launch/reversal even if the estimated clock runs ahead.
        const travel = incoming && !outgoing && ball.vz
          ? Math.max(0, assistedReach.minZ - depth) * TICKS_PER_SECOND / Math.abs(ball.vz) : 0;
        const expected = Math.max(duration / 2 + (incoming ? BALL_DELAY_TICKS : 0), elapsed + travel);
        const phase = elapsed * 0.5 / expected;
        const approach = phase <= 0.35 ? phase : 0.35 + 0.12 * (1 - Math.exp(-(phase - 0.35) / 0.12));
        progress = Math.max(progress, approach);
      }
    }
    return { target, progress, type, charge };
  };
}
