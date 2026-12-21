import { serveStance } from "@tennis-duel/game-config";
import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import type { BeanVisualPose } from "../game/bean-pose";
import { ONLINE_BALL_RADIUS } from "./online-stroke";

type HandPose = Pick<BeanVisualPose, "leftArm" | "leftPalm" | "leftCurl">;

export function createServeDribble() {
  const wrist = new Vector3(), palm = new Quaternion(), angles = new Euler();
  let phase = 0;
  return (pose: HandPose, ball: Vector3, time: number, toss: number) => {
    // Freeze the dribble phase at release so neither hand nor ball starts a new cycle mid-toss.
    if (toss === 0) phase = (time % 0.8) / 0.8;
    const lift = 4 * phase * (1 - phase);
    const press = Math.sin(2 * Math.PI * phase);
    const weight = 1 - toss;
    ball.set(
      MathUtils.lerp(-0.79, serveStance.contact.x, toss),
      MathUtils.lerp(ONLINE_BALL_RADIUS + 0.57 * lift, serveStance.contact.y, toss) + 1.45 * toss * weight,
      MathUtils.lerp(-0.33, serveStance.contact.z, toss),
    );
    // The mesh palm faces -Z and fingers extend along -Y. Tilt through contact
    // and let the elbow follow a smaller arc as the wrist pushes down.
    palm.setFromEuler(angles.set(-Math.PI / 2 + 0.16 * press, -2.9, 0.04, "YXZ"));
    pose.leftPalm.slerp(palm, weight);
    pose.leftArm.end.lerp(wrist.set(-0.765, 0.60 + 0.31 * lift * lift + 0.025 * press, -0.22), weight);
    pose.leftArm.joint.lerp(wrist.set(-0.67, 0.68 + lift * 0.14 + 0.024 * press, 0.048), weight);
    pose.leftCurl = MathUtils.lerp(0.075 + 0.11 * (1 - lift), pose.leftCurl, toss);
  };
}
