import { describe, expect, it } from "vitest";
import { Euler, Matrix4, Vector3 } from "three";
import { trainingDefaults as config } from "@tennis-duel/game-config";
import { calculateCharacterPose, type CharacterAnimationInput } from "./character-animation";
import { calculateGuardedPose, calculatePracticeReturn, serveTiming } from "./racket-animation";
import { getRacketGripOffset } from "./racket-model";
import { beanEyePose, createTrainingGrip, createMascotFingers, createMascotPalmGeometry, TRAINING_GRIP_WRIST } from "./mascot-model";
import { advanceGaitPhase } from "./bean-footwork";
import { createBeanPoseSolver, type Limb } from "./bean-pose";

const ready: CharacterAnimationInput = {
  elapsedSeconds: 0, movement: { x: 0, z: 0 }, sprinting: false,
  actionPhase: "grounded", jumpHeight: 0, diveProgress: 0, chargeRatio: 0,
};

function sample(height: number, phase = 0.5, overrides: Partial<CharacterAnimationInput> = {},
  solve = createBeanPoseSolver(), velocity = { x: 0, z: 0 }) {
  const input: CharacterAnimationInput = {
    ...ready, swingKind: "regular", swingSide: "forehand", swingProgress: phase,
    contactHeight: height, chargeRatio: 1, ...overrides,
  };
  const base = calculateCharacterPose(config.player.animation, input);
  const racket = calculateGuardedPose(config.racket.animation, {
    kind: input.swingKind, strokeSide: input.swingSide, swingProgress: input.swingProgress,
    chargeRatio: input.chargeRatio, preparationBlend: input.preparationBlend,
    contactTarget: { x: input.swingSide === "backhand" ? -0.54 : 0.54, y: height,
      z: -0.94 - velocity.z * config.racket.swingDurationSeconds * (phase - 0.5) },
  });
  const before = structuredClone({ base, racket });
  const pose = solve(base, input, racket, velocity);
  expect({ base, racket }).toEqual(before);
  return { pose, racket, base };
}

function length({ start, joint, end }: Limb) {
  return start.distanceTo(joint) + joint.distanceTo(end);
}

const sprint = { movement: { x: 0, z: -1 }, sprinting: true };
const speed = config.player.sprintSpeed;
function running(height: number, phase = 0.5) {
  return sample(height, phase, sprint, createBeanPoseSolver(), { x: 0, z: -speed }).pose;
}

it.each([0.77, 0.78])("keeps the scaled wrist attached to the handle and clear of the floor at scale %s", scale => {
  const solve = createBeanPoseSolver(scale);
  const ratio = scale / config.racket.modelScale;
  const { palm, fingers } = createTrainingGrip();
  const meshes = [palm, ...fingers];
  const point = new Vector3();
  let minimum = Infinity;
  for (const height of [config.racket.contactReach.minY, 1.12, config.racket.contactReach.maxY]) {
    for (let i = 0; i <= (scale === 0.77 ? 60 : 0); i++) {
      const progress = i / 60;
      const racket = calculatePracticeReturn(config.racket.animation, progress, height);
      const input: CharacterAnimationInput = progress > 0 && progress < 1
        ? { ...ready, swingKind: "regular", swingSide: "forehand", swingProgress: progress, contactHeight: height }
        : ready;
      const pose = solve(calculateCharacterPose(config.player.animation, input), input, racket, ready.movement);
      const grip = point.copy(getRacketGripOffset(scale)).applyQuaternion(pose.gripRotation).add(pose.racketPosition);
      expect(grip.distanceTo(pose.grip)).toBeLessThan(0.001);
      const wrist = point.copy(TRAINING_GRIP_WRIST).multiplyScalar(ratio).applyQuaternion(pose.gripRotation).add(pose.grip);
      expect(wrist.distanceTo(pose.rightArm.end)).toBeLessThan(0.001);
      for (const mesh of meshes) {
        const positions = mesh.getAttribute("position");
        for (let j = 0; j < positions.count; j++) {
          point.fromBufferAttribute(positions, j).multiplyScalar(ratio).applyQuaternion(pose.gripRotation);
          minimum = Math.min(minimum, pose.grip.y + point.y);
        }
      }
    }
  }
  meshes.forEach(mesh => mesh.dispose());
  expect(minimum).toBeGreaterThan(0);
});

describe("training Bean visual pose", () => {
  it("loads the forward knee and reaches a low forehand with less arm stretch", () => {
    const low = running(0.5);
    const middle = running(1.1);
    const high = running(1.6);
    const knee = low.rightLeg;
    const bend = knee.joint.clone().sub(knee.start).angleTo(knee.end.clone().sub(knee.joint));
    expect(low.rightKneeRotationX).toBeCloseTo(bend);
    expect(low.rightArm.joint.y).toBeLessThan(low.rightArm.end.y - 0.1);
    expect(low.rightArm.joint.y).toBeLessThan(low.rightArm.start.y - 0.1);
    // Leave a visible shin above the shoe and an upstroke from elbow to wrist.
    expect(knee.joint.y - knee.end.y).toBeGreaterThan(0.24);
    expect(knee.start.y - knee.joint.y).toBeLessThan(0.115);
    expect(low.rightArm.end.y - low.rightArm.joint.y).toBeGreaterThan(0.19);
    expect(low.rightArm.start.y - low.rightArm.joint.y).toBeGreaterThan(0.28);
    expect(low.support).toBe("right");
    expect(low.rightKneeRotationX).toBeGreaterThan(low.leftKneeRotationX);
    expect(low.rightKneeRotationX).toBeGreaterThan(high.rightKneeRotationX);
    expect(low.rightLeg.end.z).toBeLessThan(low.leftLeg.end.z - 0.45);
    expect(low.rightLeg.joint.z).toBeLessThan(low.rightLeg.end.z);
    expect(low.bodyPosition.y).toBeLessThan(high.bodyPosition.y);
    expect(length(low.rightArm)).toBeLessThan(0.91);
    expect(Math.abs(length(low.rightArm) - length(middle.rightArm))).toBeLessThan(0.233);
    expect(length(middle.rightArm)).toBeLessThan(0.75);
  });

  it("plants the leading shoe in court space only during the running stroke", () => {
    const contact = running(0.5);
    for (const phase of [0.44, 0.48, 0.54, 0.58]) {
      const pose = running(0.5, phase);
      const travel = speed * config.racket.swingDurationSeconds * (phase - 0.5);
      expect(pose.rightLeg.shoe.z - travel).toBeCloseTo(contact.rightLeg.shoe.z, 3);
      expect(pose.rightLeg.shoe.y).toBeCloseTo(0.102);
      expect(pose.leftLeg.shoe.y).toBeGreaterThan(pose.rightLeg.shoe.y);
    }
    expect(running(0.5, 1).support).toBeNull();
    expect(sample(0.5, 0.5, sprint).pose.support).toBeNull(); // blocked at the fence
    const moving = { x: 0, z: -speed };
    expect(sample(0.5, 0.5, { ...sprint, actionPhase: "jumping" }, createBeanPoseSolver(), moving).pose.support).toBeNull();
    expect(sample(0.5, 0.5, { ...sprint, swingSide: "backhand" }, createBeanPoseSolver(), moving).pose.support).toBeNull();
    expect(sample(0.5, 0.5, sprint, createBeanPoseSolver(), { x: 0, z: -config.player.walkSpeed }).pose.support).toBeNull();
    for (const x of [-1, 1]) {
      const pose = sample(0.5, 0.5, { movement: { x, z: 0 }, sprinting: true },
        createBeanPoseSolver(), { x: speed * x, z: 0 }).pose;
      expect(pose.support).toBe(x < 0 ? "left" : "right");
      expect(pose.leftLeg.shoe.x).toBeLessThan(pose.rightLeg.shoe.x);
    }
  });

  it.each(["forehand", "backhand"] as const)("keeps both feet and knees quiet through a stationary %s", (swingSide) => {
    const guard = sample(0.5, 0, { chargeRatio: 0, swingKind: undefined }).pose;
    for (const phase of [0, 0.27, 0.5, 0.8, 1]) {
      const { pose } = sample(0.5, phase, { swingSide });
      expect(pose.support).toBeNull();
      for (const leg of ["leftLeg", "rightLeg"] as const) {
        expect(pose[leg].shoe.distanceTo(guard[leg].shoe)).toBeLessThan(0.001);
        expect(pose[leg].joint.distanceTo(guard[leg].joint)).toBeLessThan(0.001);
      }
    }
  });

  it.each(["forehand", "backhand"] as const)("keeps the palm and all fingers above the clay on %s", (swingSide) => {
    const { palm, fingers } = createTrainingGrip();
    const hands = [
      [palm, ...fingers],
      // Every animated vertex lies between these three shapes.
      [createMascotPalmGeometry("left"), ...[0, 0.5, 1].flatMap(curl => createMascotFingers("left", curl))],
    ];
    const matrix = new Matrix4();
    let minimum = Infinity;
    for (const height of [config.racket.contactReach.minY, 0.5, 0.8, 1, 1.1, config.racket.contactReach.maxY]) {
      for (const chargeRatio of [0, 0.5, 1]) {
        for (let i = 0; i <= 100; i++) {
          const { pose } = sample(height, i / 100, { chargeRatio, swingSide });
          hands.forEach((hand, index) => {
            const m = matrix.makeRotationFromQuaternion(index ? pose.leftPalm : pose.gripRotation).elements;
            const y = index ? pose.leftArm.end.y : pose.grip.y;
            for (const mesh of hand) {
              const points = mesh.getAttribute("position");
              for (let j = 0; j < points.count; j++) {
                minimum = Math.min(minimum, y + m[1] * points.getX(j)
                  + m[5] * points.getY(j) + m[9] * points.getZ(j));
              }
            }
          });
        }
      }
    }
    for (const mesh of hands.flat()) mesh.dispose();
    expect(minimum).toBeGreaterThan(0.025);
  });

  it("keeps the running elbow and knee continuous as the grip sweeps a fixed target", () => {
    const solve = createBeanPoseSolver();
    let elbow: Vector3 | undefined, knee: Vector3 | undefined;
    for (let i = 0; i <= 100; i++) {
      const phase = i / 100;
      const elapsedSeconds = config.shot.maxChargeSeconds + phase * config.racket.swingDurationSeconds;
      const { pose, racket } = sample(0.5, phase, {
        ...sprint, elapsedSeconds, gaitPhase: elapsedSeconds * config.player.animation.sprintCadenceHz * Math.PI * 2,
      }, solve, { x: 0, z: -speed });
      const { x, y, z } = racket.rotation;
      const normal = new Vector3(0, 0, 1).applyEuler(new Euler(x, y, z));
      expect(new Vector3(0, 0, 1).applyQuaternion(pose.gripRotation).distanceTo(normal)).toBeLessThan(1e-6);
      if (elbow && knee) {
        expect(pose.rightArm.joint.distanceTo(elbow)).toBeLessThan(0.12);
        expect(pose.rightLeg.joint.distanceTo(knee)).toBeLessThan(0.05);
      }
      elbow = pose.rightArm.joint.clone();
      knee = pose.rightLeg.joint.clone();
    }
  });

  it("tracks the grip through the sweep without a discontinuity at full extension", () => {
    for (const height of [0.5, 1.1, 1.6]) {
      let previous: Vector3 | undefined;
      for (let i = 0; i <= 100; i++) {
        const { pose, racket } = sample(height, i / 100);
        const { x, y, z } = racket.rotation;
        const wrist = new Vector3().copy(getRacketGripOffset(config.racket.modelScale))
          .add(TRAINING_GRIP_WRIST).applyQuaternion(pose.gripRotation).add(racket.position);
        const normal = new Vector3(0, 0, 1).applyEuler(new Euler(x, y, z));
        expect(new Vector3(0, 0, 1).applyQuaternion(pose.gripRotation).distanceTo(normal)).toBeLessThan(1e-6);
        expect(pose.rightArm.end.distanceTo(wrist)).toBeLessThan(0.001);
        if (previous) expect(pose.rightArm.joint.distanceTo(previous)).toBeLessThan(0.12);
        previous = pose.rightArm.joint;
      }
    }
  });
});

it("hides the open ends inside the shoulders and directs the shins into the collars", () => {
  for (const phase of [0, 0.27, 0.5, 0.75, 1]) {
    const { pose } = sample(0.5, phase);
    const torso = new Vector3().copy(pose.bodyPosition);
    torso.y += 0.88;
    for (const arm of [pose.leftArm, pose.rightArm]) {
      expect(arm.start.distanceTo(torso)).toBeLessThan(0.4);
    }
    for (const leg of [pose.leftLeg, pose.rightLeg]) {
      const ankle = leg.end.clone().sub(leg.shoe).applyQuaternion(leg.rotation.clone().invert());
      expect(ankle.z).toBeCloseTo(0.07, 2);
      expect(ankle.y).toBeGreaterThan(0.05);
      expect(leg.start.y).toBeGreaterThan(leg.end.y);
    }
  }
});

it("blends the planted leg back to guard when the runner stops", () => {
  const solve = createBeanPoseSolver();
  const held = sample(0.5, 0.5, sprint, solve, { x: 0, z: -speed }).pose;
  const shoe = held.rightLeg.shoe.clone();
  const next = sample(0.5, 0.5, { elapsedSeconds: 1 / 60 }, solve).pose;
  expect(next.support).toBeNull();
  expect(next.rightLeg.shoe.distanceTo(shoe)).toBeLessThan(0.12);
  const settled = sample(0.5, 0.5, { elapsedSeconds: 0.2 }, solve).pose;
  expect(settled.rightLeg.shoe.distanceTo(sample(0.5).pose.rightLeg.shoe)).toBeLessThan(0.001);
});

it("passes through a neutral stance as the sprint reverses", () => {
  const solve = createBeanPoseSolver();
  for (let i = 0; i <= 12; i++) {
    const x = i === 0 ? 1 : -1;
    const { pose } = sample(0.5, 0.5, {
      elapsedSeconds: i / 60, movement: { x, z: 0 }, sprinting: true,
    }, solve, { x: x * speed, z: 0 });
    expect(pose.leftLeg.shoe.x).toBeLessThan(pose.rightLeg.shoe.x);
    if (i === 0) expect(pose.support).toBe("right");
    if (i === 6) expect(pose.support).toBeNull();
    if (i === 12) expect(pose.support).toBe("left");
  }
});

it("keeps the low elbow in front of the belly, with space for the forearm", () => {
  const { pose } = sample(0.5);
  const center = new Vector3().copy(pose.bodyPosition);
  center.y += 0.88;
  expect(pose.rightArm.joint.distanceTo(center)).toBeGreaterThan(0.6);
});

it("attaches both thighs inside the moving torso on serve, smash and backhand", () => {
  for (const input of [
    { swingKind: undefined, serveProgress: 0.65 },
    { swingKind: "smash" as const },
    { swingSide: "backhand" as const, swingProgress: 0.25 },
    { actionPhase: "jumping" as const, jumpHeight: 0.5 },
  ]) {
    const { pose } = sample(0.5, 0, input);
    const center = new Vector3().copy(pose.bodyPosition);
    center.y += 0.88;
    // An inscribed sphere of radius 0.5 m contains the complete first ring.
    for (const leg of [pose.leftLeg, pose.rightLeg]) {
      expect(leg.start.distanceTo(center) + 0.123).toBeLessThan(0.5);
    }
  }
});

function move(solve: ReturnType<typeof createBeanPoseSolver>, elapsedSeconds: number, gaitPhase: number,
  velocity: { x: number; z: number }, root: { x: number; z: number; yaw: number },
  overrides: Partial<CharacterAnimationInput> = {}) {
  const input = { ...ready, elapsedSeconds, gaitPhase, movement: velocity, sprinting: true, ...overrides };
  return solve(calculateCharacterPose(config.player.animation, input), input,
    calculateGuardedPose(config.racket.animation, input), velocity, root);
}

describe("court footwork", () => {
  it.each([true, false])("keeps cadence tied to distance at 30 and 60 fps (sprint %s)", running => {
    const meters = running ? speed : config.player.walkSpeed;
    const cycle = (fps: number) => {
      let phase = 0;
      for (let i = 0; i < fps; i++) phase = advanceGaitPhase(phase, meters / fps, running);
      return phase;
    };
    expect(cycle(30)).toBeCloseTo(cycle(60), 8);
    expect(cycle(60)).toBeCloseTo(2 * Math.PI * (running ? 2.5 : 1.8));
  });

  it.each([30, 60])("anchors alternating soles through a turn, reverses and settles at %i fps", fps => {
    const solve = createBeanPoseSolver();
    const root = { x: 0, z: 10, yaw: -0.48 };
    const axis = new Vector3(0, 1, 0);
    let phase = 0, time = 0;
    const guard = move(solve, time, phase, { x: 0, z: 0 }, root);
    const start = guard.leftLeg.shoe.clone();
    expect(start.x).toBeLessThan(-0.31);
    expect(guard.leftArm.end.z).toBeLessThan(-0.44);
    expect(guard.leftArm.end.x).toBeGreaterThan(-0.35);
    for (const [dx, dz] of [[Math.SQRT1_2, -Math.SQRT1_2], [1, 0], [-1, 0], [0, 1], [0, 0]] as const) {
      const contacts = new Set<string>();
      let last = "", pinned = 0;
      const sole = new Vector3();
      for (let i = 0; i < fps; i++) {
        time += 1 / fps;
        root.x += speed * dx / fps;
        root.z += speed * dz / fps;
        root.yaw += Math.min(1, 6 / fps) * ((dz < 0 ? -0.78 : -0.48) - root.yaw);
        const local = new Vector3(dx, 0, dz).multiplyScalar(speed).applyAxisAngle(axis, -root.yaw);
        phase = advanceGaitPhase(phase, local.length() / fps, true);
        const pose = move(solve, time, phase, local, root);
        expect(pose.leftLeg.shoe.x).toBeLessThan(pose.rightLeg.shoe.x - 0.32);
        for (const leg of [pose.leftLeg, pose.rightLeg]) {
          for (const z of [-0.318, 0.249]) {
            const y = new Vector3(0, -0.09, z).applyQuaternion(leg.rotation).add(leg.shoe).y;
            expect(y).toBeGreaterThanOrEqual(0);
          }
        }
        if (i === 0 && dx === -1) expect(pose.support).toBeNull();
        if (!pose.support) { last = ""; continue; }
        const foot = pose.support === "right" ? pose.rightLeg : pose.leftLeg;
        const toe = new Vector3(0, -0.09, -0.2).applyQuaternion(foot.rotation).add(foot.shoe)
          .applyAxisAngle(axis, root.yaw).add(new Vector3(root.x, 0, root.z));
        if (last === pose.support) {
          expect(toe.distanceTo(sole)).toBeLessThan(0.001);
          pinned++;
        }
        contacts.add(pose.support);
        last = pose.support;
        sole.copy(toe);
      }
      if (dx || dz) {
        expect(contacts.size).toBe(2);
        expect(pinned).toBeGreaterThan(0);
      } else {
        expect(contacts.size).toBe(0);
        expect(guard.leftLeg.shoe.distanceTo(start)).toBeLessThan(0.001);
      }
    }
  });

  it("opposes the free arm to the forward foot and releases support in the air", () => {
    const root = { x: 0, z: 7, yaw: 0 }, velocity = { x: 0, z: -speed };
    const forward = move(createBeanPoseSolver(), 0, Math.PI * 1.5, velocity, root);
    const trailing = move(createBeanPoseSolver(), 0, Math.PI / 2, velocity, root);
    expect(forward.rightLeg.shoe.z).toBeLessThan(trailing.rightLeg.shoe.z - 0.48);
    expect(forward.leftArm.end.z).toBeLessThan(trailing.leftArm.end.z - 0.3);
    expect(trailing.rightLeg.shoe.y).toBeGreaterThan(0.2);
    for (const actionPhase of ["jumping", "diving", "recovering"] as const) {
      const solve = createBeanPoseSolver();
      expect(move(solve, 0, 0, velocity, root).support).toBe("right");
      expect(move(solve, 0.01, 0, velocity, root, { actionPhase }).support).toBeNull();
    }
  });
});

it("keeps the free dive and recovery above the clay without altering the collision pose", () => {
  const solve = createBeanPoseSolver();
  let elapsedSeconds = 0;
  for (const actionPhase of ["diving", "recovering"] as const) {
    for (let i = 0; i <= 60; i++) {
      const diveProgress = actionPhase === "diving" ? i / 60 : 1 - i / 60;
      const tilt = -Math.PI / 2 * diveProgress ** 2 * (3 - 2 * diveProgress);
      const jumpHeight = -0.55 * Math.sin(tilt);
      const t = diveProgress * config.player.dive.durationSeconds / config.racket.swingDurationSeconds;
      const swingProgress = actionPhase === "diving" && t <= 1 ? t : undefined;
      const input = { ...ready, elapsedSeconds, actionPhase, jumpHeight, diveProgress, swingProgress };
      elapsedSeconds += 1 / 140;
      const racket = calculateGuardedPose(config.racket.animation, { ...input, kind: "dive" });
      const original = structuredClone(racket);
      const pose = solve(calculateCharacterPose(config.player.animation, input), input, racket, ready.movement);
      const up = new Vector3(0, Math.cos(tilt), -Math.sin(tilt));
      if (diveProgress > 0.92) expect(pose.racketPosition.y).toBeGreaterThan(1.85);
      expect(pose.grip.dot(up) + jumpHeight).toBeGreaterThan(0.17);
      expect(pose.rightArm.joint.dot(up) + jumpHeight).toBeGreaterThan(0.105);
      expect(pose.support).toBeNull();
      expect(racket).toEqual(original);
    }
  }
});

it("absorbs the landing and returns to guard after a jump", () => {
  const solve = createBeanPoseSolver();
  const root = { x: 0, z: 0, yaw: 0 };
  move(solve, 0, 0, ready.movement, root, { actionPhase: "jumping", jumpHeight: 0.2 });
  move(solve, 0.05, 0, ready.movement, root);
  const load = move(solve, 0.1, 0, ready.movement, root);
  const reset = move(solve, 0.3, 0, ready.movement, root);
  expect(load.bodyPosition.y).toBeLessThan(reset.bodyPosition.y - 0.05);
  expect(reset.bodyPosition).toEqual(move(createBeanPoseSolver(), 0, 0, ready.movement, root).bodyPosition);
});

it("keeps the racket on its target in a dive and preserves the release and serve contact", () => {
  const solve = createBeanPoseSolver();
  const frames: CharacterAnimationInput[] = [
    { ...ready, actionPhase: "diving", diveProgress: 0.38, swingKind: "dive", swingProgress: 0.5,
      jumpHeight: 0.18, contactHeight: 0.36 },
    { ...ready, serveProgress: serveTiming.release / serveTiming.duration },
    { ...ready, serveProgress: serveTiming.contact / serveTiming.duration },
  ];
  for (const input of frames) {
    const base = calculateCharacterPose(config.player.animation, input);
    const racket = calculateGuardedPose(config.racket.animation, {
      ...input, kind: input.swingKind, contactTarget: { x: 0.5, y: 0.62, z: -0.54 },
    });
    const pose = solve(base, input, racket, ready.movement);
    expect(pose.racketPosition.distanceTo(new Vector3().copy(racket.position))).toBeLessThan(1e-6);
    const { x, y, z } = racket.rotation;
    const expected = new Vector3().copy(getRacketGripOffset(config.racket.modelScale))
      .applyEuler(new Euler(x, y, z)).add(racket.position);
    expect(pose.grip.distanceTo(expected)).toBeLessThan(1e-6);
    if (input.serveProgress !== undefined) {
      expect(new Vector3().copy(pose.bodyPosition).distanceTo(base.bodyPosition)).toBeLessThan(1e-6);
      expect(pose.leftArmRotationX).toBe(base.leftArmRotationX);
    }
  }
});

it("advances the hitting shoulder across the chest and extends on a high backhand", () => {
  const middle = sample(1.1, 0.5, { swingSide: "backhand" }).pose;
  const high = sample(1.65, 0.5, { swingSide: "backhand" }).pose;
  const setup = sample(1.1, 0, { swingSide: "backhand", chargeRatio: 0 }).pose;
  expect(middle.rightArm.start.z).toBeLessThan(setup.rightArm.start.z - 0.1);
  expect(high.rightArm.start.y).toBeGreaterThan(middle.rightArm.start.y + 0.08);
});

it("keeps the strings and rim clear of both eyes throughout a high backhand", () => {
  const { modelScale } = config.racket;
  // Look through the racket plane from the front and the original three-quarter
  // view. Include the string bed even when a ray could pass between strings.
  const cameras = [new Vector3(0, 1.75, -5.4), new Vector3(-1.45, 2.02, -5.1)];
  const yaw = -config.player.animation.readyStanceYawRadians;
  for (const camera of cameras) camera.applyAxisAngle(new Vector3(0, 1, 0), yaw);
  const eyes = ([-1, 1] as const).map(side => new Vector3(...beanEyePose(side).position));
  for (const height of [1.45, 1.65]) {
    for (const chargeRatio of [0, 0.5, 1]) {
      for (let i = 0; i <= 60; i++) {
        const { pose, racket } = sample(height, i / 60, {
          swingSide: "backhand", chargeRatio, preparationBlend: chargeRatio === 0 ? 0 : 1,
        });
        const { x, y, z } = pose.bodyRotation;
        const torso = new Vector3().copy(pose.bodyPosition);
        torso.y += 0.88;
        const inverse = pose.gripRotation.clone().invert();
        const local = (point: Vector3) => point.clone().sub(pose.racketPosition).applyQuaternion(inverse);
        expect(pose.racketPosition.distanceTo(racket.position)).toBeLessThan(1e-6);
        expect(local(pose.grip).distanceTo(getRacketGripOffset(modelScale))).toBeLessThan(0.001);
        for (const eye of eyes) {
          const end = local(eye.clone().applyEuler(new Euler(x, y, z)).add(torso));
          for (const camera of cameras) {
            const start = local(camera);
            const t = start.z / (start.z - end.z);
            if (t < 0 || t > 1) continue;
            const point = start.lerp(end, t);
            // Inflate the frame by the eye's vertical radius.
            expect(Math.hypot(point.x / (0.3 * modelScale + 0.084),
              point.y / (0.4 * modelScale + 0.084))).toBeGreaterThan(1);
          }
        }
      }
    }
  }
});

it("keeps a high backhand outside the torso while preserving the string plane", () => {
  const solve = createBeanPoseSolver();
  for (let i = 0; i <= 40; i++) {
    const { pose, racket } = sample(1.45, i / 40, {
      swingSide: "backhand", preparationBlend: 1, elapsedSeconds: i * 0.008,
    }, solve);
    const { x, y, z } = racket.rotation;
    const normal = new Vector3(0, 0, 1).applyEuler(new Euler(x, y, z));
    expect(new Vector3(0, 0, 1).applyQuaternion(pose.gripRotation).distanceTo(normal)).toBeLessThan(1e-6);
    const belly = new Vector3().copy(pose.bodyPosition);
    belly.y += 0.88;
    expect(pose.grip.distanceTo(belly)).toBeGreaterThan(0.62);
  }
});

it("reverses the arm swing with the stride when backpedaling", () => {
  const root = { x: 0, z: 7, yaw: 0 };
  const velocity = { x: 0, z: speed };
  const ahead = move(createBeanPoseSolver(), 0, Math.PI / 2, velocity, root);
  const behind = move(createBeanPoseSolver(), 0, Math.PI * 1.5, velocity, root);
  expect(ahead.rightLeg.shoe.z).toBeLessThan(behind.rightLeg.shoe.z);
  expect(ahead.leftArm.end.z).toBeLessThan(behind.leftArm.end.z);
});

describe("free hand in training", () => {
  const root = { x: 0, z: 7, yaw: 0 };
  const velocity = { x: 0, z: -speed };
  it("leaves room for the cuff on the first and last steps", () => {
    const solve = createBeanPoseSolver();
    const last = move(solve, 0, 0, ready.movement, root).leftPalm.clone();
    for (let i = 1; i <= 36; i++) {
      const phase = Math.min(30, i) * Math.PI / 12;
      const pose = move(solve, i / 60, phase, i <= 30 ? velocity : ready.movement, root);
      const forearm = pose.leftArm.end.clone().sub(pose.leftArm.joint);
      expect(forearm.dot(new Vector3(0, -1, 0).applyQuaternion(pose.leftPalm))).toBeGreaterThan(0.179);
      expect(last.angleTo(pose.leftPalm)).toBeLessThan(0.65);
      last.copy(pose.leftPalm);
    }
  });

  it("brings the free hand into position during serve preparation", () => {
    const input = { ...ready, swingKind: "regular" as const, servePreparation: 1 };
    const prep = createBeanPoseSolver()(calculateCharacterPose(config.player.animation, input), input,
      calculateGuardedPose(config.racket.animation, input), ready.movement, root);
    const toss = move(createBeanPoseSolver(), 0, 0, ready.movement, root, { serveProgress: 0 });
    expect(prep.leftArm.end.distanceTo(toss.leftArm.end)).toBeLessThan(0.06);
    expect(prep.leftPalm.angleTo(toss.leftPalm)).toBeLessThan(0.01);
    expect(prep.leftCurl).toBeCloseTo(toss.leftCurl);
  });

  it("relaxes in guard, changes the wrist through the stride and opens at release", () => {
    const guard = move(createBeanPoseSolver(), 0, 0, ready.movement, root);
    const front = move(createBeanPoseSolver(), 0, Math.PI * 1.5, velocity, root);
    const back = move(createBeanPoseSolver(), 0, Math.PI / 2, velocity, root);
    expect(guard.leftCurl).toBeLessThan(0.35);
    expect(front.leftCurl).toBeGreaterThan(guard.leftCurl + 0.25);
    expect(back.leftCurl).toBeGreaterThan(front.leftCurl + 0.1);
    expect(back.leftPalm.angleTo(front.leftPalm)).toBeGreaterThan(0.7);
    for (const pose of [guard, front, back]) {
      const direction = pose.leftArm.end.clone().sub(pose.leftArm.joint).normalize();
      expect(new Vector3(0, -1, 0).applyQuaternion(pose.leftPalm).dot(direction)).toBeGreaterThan(0.45);
    }
    const toss = move(createBeanPoseSolver(), 0, 0, ready.movement, root,
      { serveProgress: serveTiming.release / serveTiming.duration });
    expect(toss.leftCurl).toBeCloseTo(0);
  });

  it.each(["forehand", "backhand"] as const)("changes finger tension through the %s and recovers", swingSide => {
    const curl = (phase: number) => sample(0.5, phase, { swingSide }).pose.leftCurl;
    expect(curl(0)).toBeGreaterThan(0.35);
    expect(Math.abs(curl(0) - curl(0.5))).toBeGreaterThan(0.2);
    expect(curl(1)).toBeCloseTo(move(createBeanPoseSolver(), 0, 0, ready.movement, root).leftCurl);
    let previous = curl(0);
    for (let i = 1; i <= 60; i++) {
      const value = curl(i / 60);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
      expect(Math.abs(value - previous)).toBeLessThan(0.1);
      previous = value;
    }
  });
});

it("supports the tossed ball above the free palm until the existing release time", () => {
  const root = { x: 0, z: 0, yaw: 0 };
  for (let i = 0; i <= 12; i++) {
    const serveProgress = i / 12 * serveTiming.release / serveTiming.duration;
    const input = { ...ready, serveProgress };
    const base = calculateCharacterPose(config.player.animation, input);
    const pose = move(createBeanPoseSolver(), 0, 0, ready.movement, root, { serveProgress });
    const { x, y, z } = base.bodyRotation;
    // Mirror the serve's simulation anchor, independent of the visual wrist.
    const ball = new Vector3(0, -0.38, -0.04)
      .applyEuler(new Euler(base.leftElbowRotationX, 0, 0))
      .add(new Vector3(0, -0.31, -0.035))
      .applyEuler(new Euler(base.leftArmRotationX, 0, -0.45 + base.leftArmRotationZ))
      .add(new Vector3(-0.49, -0.05, -0.04))
      .applyEuler(new Euler(x, y, z)).add(base.bodyPosition);
    ball.y += 0.88;
    const local = ball.sub(pose.leftArm.end).applyQuaternion(pose.leftPalm.clone().invert());
    expect(local.y).toBeCloseTo(-0.11, 2);
    expect(local.z).toBeLessThan(-0.14);
    expect(local.z).toBeGreaterThan(-0.17);
  }
});
