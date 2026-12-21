import { MathUtils, Vector3 } from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import type { Foot } from "./bean-pose";

const { walkSpeed, sprintSpeed, animation } = trainingDefaults.player;
const { smoothstep, lerp } = MathUtils;
const up = new Vector3(0, 1, 0);
const soleHeight = 0.102;
export type CourtRoot = { x: number; z: number; yaw: number };

export function advanceGaitPhase(phase: number, distance: number, running: boolean) {
  const cadence = running ? animation.sprintCadenceHz : animation.walkCadenceHz;
  return phase + distance * cadence * 2 * Math.PI / (running ? sprintSpeed : walkSpeed);
}

/** Per-player visual state. Never move the simulation root to satisfy a planted foot. */
export function createFootwork() {
  const motion = new Vector3(), direction = new Vector3(), delta = new Vector3();
  const anchor = new Vector3(), local = new Vector3(), axis = new Vector3(), pole = new Vector3();
  let yaw = 0, locked = 0, cycle = 0, extent = 0, moving = 0, sprint = 0;
  let contact = 0;

  function begin(dt: number, phase: number, velocity: { x: number; z: number }, grounded: boolean, plant: number) {
    const speed = Math.hypot(velocity.x, velocity.z);
    direction.set(velocity.x, 0, velocity.z).normalize();
    if (!grounded || speed < 0.01 || direction.dot(motion) < 0.7 || dt > 0.1) locked = 0;
    if (!grounded) direction.setScalar(0);
    // Pass through the ready stance on reversal. At the fence use actual travel.
    const amount = Math.min(1, speed / walkSpeed);
    motion.add(delta.copy(direction).multiplyScalar(amount).sub(motion).clampLength(0, dt * 12));
    moving = motion.length();
    sprint = smoothstep(speed, walkSpeed, sprintSpeed);
    cycle = phase;
    const step = Math.round(phase / Math.PI);
    const angle = phase - step * Math.PI;
    // Shorter contact for a shuffle keeps the shoes from crossing.
    extent = lerp(0.76, 0.58, Math.abs(motion.x));
    const aligned = grounded && moving > 0.99 && direction.dot(motion) > 0.97;
    contact = aligned && plant === 0 && Math.abs(angle) <= extent ? (step % 2 ? -1 : 1) : 0;
    const weight = Math.cos(phase) * moving * (1 - plant);
    // Reverse the free arm with the travel direction, even during a retreat.
    const swing = Math.sin(phase) * (motion.z + 0.35 * motion.x);
    return { moving, weight, swing };
  }

  function step(leg: Foot, side: number) {
    const angle = Math.atan2(side * Math.sin(cycle), side * Math.cos(cycle));
    const elapsed = Math.abs(angle);
    const meters = 1 / advanceGaitPhase(0, 1, sprint > 0.5);
    // The sole travels backwards at court speed during stance. Round off the
    // ends of the stride, then fold the trailing heel on the return arc.
    const blend = smoothstep(elapsed, extent, 1.6);
    const reach = -meters * lerp(angle, Math.sin(angle), blend);
    const air = smoothstep(elapsed, extent, 2.3);
    const sideStep = motion.x * reach;
    const lateral = sideStep / (1 + Math.abs(sideStep) * (sideStep * side < 0 ? 3.6 : 1.6));
    const toe = Math.sin(angle) * smoothstep(elapsed, extent, 1.8) * motion.z
      * (angle > 0 ? 0.57 : 0.32);
    // Keep both ends of the long sole clear when it rolls off the toe or heel.
    const lift = Math.abs(Math.sin(toe)) * (toe < 0 ? 0.318 : 0.249);
    leg.shoe.set(side * (0.336 + 0.051 * Math.abs(motion.x)) + lateral,
      soleHeight + lift + air * moving * (0.075 + 0.083 * sprint), -0.01 + motion.z * reach);
    leg.rotation.setFromAxisAngle(axis.set(1, 0, 0), toe);
  }

  function pin(left: Foot, right: Foot, root: CourtRoot, leading: number): "left" | "right" | null {
    const side = leading || contact;
    const leg = side < 0 ? left : right;
    if (!side) {
      locked = 0;
      return null;
    }
    if (locked !== side) {
      anchor.copy(leg.shoe).applyAxisAngle(up, root.yaw);
      anchor.x += root.x;
      anchor.z += root.z;
      locked = side;
      yaw = root.yaw;
    }
    local.set(anchor.x - root.x, soleHeight, anchor.z - root.z).applyAxisAngle(up, -root.yaw);
    // Release on a reset, an unreachable turn, or a step across the other shoe.
    if (local.distanceTo(leg.start) > 0.86 || local.distanceTo(leg.shoe) > 0.17 ||
      side * (local.x - (side < 0 ? right : left).shoe.x) < 0.38) {
      locked = 0;
      return null;
    }
    leg.shoe.copy(local);
    leg.rotation.setFromAxisAngle(up, yaw - root.yaw);
    return side < 0 ? "left" : "right";
  }

  function knee(leg: Foot, side: number) {
    // Aim the bend towards the toe, perpendicular to the hip–ankle axis.
    axis.subVectors(leg.end, leg.start);
    const length = axis.length();
    axis.normalize();
    pole.set(side * 0.35, 0, -1).applyQuaternion(leg.rotation);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    const bend = lerp(0.19, 0.045, smoothstep(length, 0.22, 0.62));
    leg.joint.lerpVectors(leg.start, leg.end, 0.5).addScaledVector(pole, bend);
  }

  return { begin, step, pin, knee };
}
