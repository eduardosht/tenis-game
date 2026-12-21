import { Quaternion, Vector3 } from "three";
import { expect, it } from "vitest";
import { serveStance } from "@tennis-duel/game-config";
import { createServeDribble } from "./serve-dribble";
import { ONLINE_BALL_RADIUS } from "./online-stroke";

function hand() {
  return {
    leftArm: { start: new Vector3(), joint: new Vector3(), end: new Vector3() },
    leftPalm: new Quaternion(), leftCurl: 0.5,
  };
}

it("keeps the open palm down over the bouncing ball and yields to the service pose", () => {
  const dribble = createServeDribble();
  const ball = new Vector3();
  for (let frame = 0; frame <= 48; frame++) {
    const pose = hand();
    dribble(pose, ball, frame / 60, 0);
    const normal = new Vector3(0, 0, -1).applyQuaternion(pose.leftPalm);
    expect(normal.y).toBeLessThan(-0.97);
    const palm = new Vector3(0, -0.11, -0.055).applyQuaternion(pose.leftPalm).add(pose.leftArm.end);
    const gap = palm.y - ball.y - ONLINE_BALL_RADIUS;
    expect(gap).toBeGreaterThan(-0.015);
    if (frame === 24) expect(Math.abs(gap)).toBeLessThan(0.01);
    expect(Math.hypot(palm.x - ball.x, palm.z - ball.z)).toBeLessThan(0.025);
    expect(pose.leftCurl).toBeLessThan(0.2);
  }
  const pose = hand();
  dribble(pose, ball, 1, 1);
  expect(pose).toEqual(hand());
  expect(ball.toArray()).toEqual([serveStance.contact.x, serveStance.contact.y, serveStance.contact.z]);
});
