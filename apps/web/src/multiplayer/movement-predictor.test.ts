import { describe, expect, it } from "vitest";
import { trainingDefaults } from "@tennis-duel/game-config";
import { createLocalMovementView, MovementPredictor } from "./movement-predictor";

describe("local movement presentation", () => {
  const at = (x: number, z = 9.4) => ({ x, z });
  it("preserves the first step and changes direction immediately across corrections", () => {
    const draw = createLocalMovementView();
    const first = draw(at(0), at(0.12), 1 / 60);
    expect(first.x).toBe(0.12);
    // One frame on the M5: a 12.1 cm correction used to erase an 11.8 cm step.
    const forward = draw(at(-0.001), at(0.117), 1 / 60);
    expect(forward.x - first.x).toBeCloseTo(0.094, 3);
    const reverse = draw(at(0.117), at(-0.003), 1 / 60);
    expect(reverse.x).toBeLessThan(forward.x);
  });

  it.each([30, 60, 120])("converges over real time at %i fps without modifying prediction", (fps) => {
    const draw = createLocalMovementView();
    const target = Object.freeze(at(0.3));
    let point = draw(at(0), at(0), 1 / fps);
    for (let i = 0; i < fps / 10; i++) point = draw(target, target, 1 / fps);
    expect(point.x).toBeCloseTo(0.3 * (1 - Math.exp(-0.1 / 0.075)));
    for (let i = 0; i < fps; i++) point = draw(target, target, 1 / fps);
    expect(point).toEqual(at(0.3));
    expect(target).toEqual(at(0.3));
  });

  it("bounds the view at the runoff and snaps on teleports and resumes", () => {
    const draw = createLocalMovementView();
    const edge = trainingDefaults.court.singlesWidth / 2 + trainingDefaults.court.sideRunoff;
    draw(at(edge), at(edge), 0.016);
    expect(draw(at(edge - 0.4), at(edge - 0.28), 0.016).x).toBe(edge);
    expect(draw(at(-3), at(-3), 0.016)).toEqual(at(-3));
    expect(draw(at(-2.8), at(-2.8), 0.4)).toEqual(at(-2.8));
  });
});

describe("MovementPredictor", () => {
  it("predicts movement immediately with the server's provisional speed", () => {
    const predictor = new MovementPredictor({ x: 0, z: 9.4 });

    const result = predictor.predict(1, { x: 1, z: 0, sprint: false }, 1 / 30);

    expect(result.position.x).toBeCloseTo(trainingDefaults.player.walkSpeed / 30);
    expect(result.position.z).toBe(9.4);
  });

  it("predicts sprint stamina locally and restores it from the server base", () => {
    const predictor = new MovementPredictor({ x: 0, z: 9.4 });
    const sprintDrain = trainingDefaults.player.sprintDrainPerSecond / 30;

    const predicted = predictor.predict(1, { x: 0, z: -1, sprint: true }, 1 / 30);
    expect(predicted.stamina).toBeCloseTo(trainingDefaults.player.staminaMax - sprintDrain);

    const reconciled = predictor.reconcile({ x: 0, z: 9.4 }, 100, 1, 10);
    expect(reconciled.stamina).toBe(100);
  });

  it("reconciles from an ack and replays later unacknowledged movement", () => {
    const predictor = new MovementPredictor({ x: 0, z: 9.4 });
    const dt = 1 / 30;
    predictor.predict(1, { x: 1, z: 0, sprint: false }, dt);
    predictor.predict(2, { x: 0, z: -1, sprint: false }, dt);

    const result = predictor.reconcile(
      { x: trainingDefaults.player.walkSpeed * dt, z: 9.4 },
      trainingDefaults.player.staminaMax,
      1,
      10,
    );

    expect(result.position.x).toBeCloseTo(trainingDefaults.player.walkSpeed * dt);
    expect(result.position.z).toBeCloseTo(9.4 - trainingDefaults.player.walkSpeed * dt);
  });

  it("replays display-frame movement samples until their transmitted sequence is acknowledged", () => {
    const predictor = new MovementPredictor({ x: 0, z: 9.4 });
    const dt = 1 / 60;
    const seq = 5;
    predictor.predict(seq, { x: 1, z: 0, sprint: false }, dt);
    predictor.predict(seq, { x: 1, z: 0, sprint: false }, dt);

    const pending = predictor.reconcile({ x: 0, z: 9.4 }, 100, seq - 1, 10);
    expect(pending.position.x).toBeCloseTo(trainingDefaults.player.walkSpeed / 30);

    const acknowledged = predictor.reconcile(
      { x: trainingDefaults.player.walkSpeed / 30, z: 9.4 },
      100,
      seq,
      11,
    );
    expect(acknowledged.position.x).toBeCloseTo(trainingDefaults.player.walkSpeed / 30);
  });

  it("removes all predicted samples already covered by the server ack", () => {
    const predictor = new MovementPredictor({ x: 0, z: 9.4 });
    predictor.predict(1, { x: 1, z: 0, sprint: false }, 1 / 30);
    predictor.predict(2, { x: 1, z: 0, sprint: false }, 1 / 30);

    const result = predictor.reconcile({ x: 0.6, z: 9.4 }, 90, 2, 10);

    expect(result.position).toEqual({ x: 0.6, z: 9.4 });
    expect(result.stamina).toBe(90);
  });

  it("ignores stale private state so an older ack cannot roll movement backward", () => {
    const predictor = new MovementPredictor({ x: 0, z: 9.4 });
    const dt = 1 / 30;
    predictor.predict(1, { x: 1, z: 0, sprint: false }, dt);

    const current = predictor.reconcile({ x: 0.4, z: 9.4 }, 95, 1, 20);
    const stale = predictor.reconcile({ x: 0.1, z: 9.4 }, 100, 0, 19);

    expect(stale).toEqual(current);
  });
});
