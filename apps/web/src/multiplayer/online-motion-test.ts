import { Vector3 } from "three";
import type { BeanRig } from "../game/BeanModel";
import { SIDES, createLimbGeometry, updateLimbGeometry } from "../game/bean-limb";

export type MotionSample = {
  local: boolean;
  phase: number;
  bends: number[];
  error: number;
};

declare global {
  interface Window {
    __BEAN_MOTION_TEST__?: (sample: MotionSample) => void;
  }
}

// Opt-in only in development. Compare the actual rings to a fresh
// surface built from this client's corresponding pose, not another clock.
export function reportBeanMotion(rig: BeanRig, local: boolean, phase: number) {
  const report = window.__BEAN_MOTION_TEST__;
  if (!report || !rig.pose) return;
  const bends: number[] = [];
  let error = 0;
  const reference = createLimbGeometry();
  for (const name of ["leftLeg", "rightLeg", "leftArm"] as const) {
    const positions = rig[name].current?.geometry.getAttribute("position");
    if (!positions) continue;
    const { start, joint, end } = rig.pose[name];
    updateLimbGeometry(reference, start, joint, end, name === "leftArm" ? "arm" : "leg");
    const expected = reference.getAttribute("position");
    const middle = new Vector3(), point = new Vector3(), target = new Vector3();
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i);
      error = Math.max(error, point.distanceTo(target.fromBufferAttribute(expected, i)));
      if (Math.abs(i + 0.5 - positions.count / 2) < SIDES / 2) middle.add(point);
    }
    bends.push(middle.divideScalar(SIDES).distanceTo(target.lerpVectors(start, end, 0.5)));
  }
  reference.dispose();
  report({ local, phase, bends, error });
}
