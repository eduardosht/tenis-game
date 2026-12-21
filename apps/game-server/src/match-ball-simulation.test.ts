import { afterEach, describe, expect, it } from "vitest";
import { serveStance, trainingDefaults } from "@tennis-duel/game-config";
import { MatchBallSimulation } from "./match-ball-simulation.js";

describe("MatchBallSimulation", () => {
  let simulation: MatchBallSimulation | undefined;
  const lowServeSpeed = trainingDefaults.ball.initialSpeed * trainingDefaults.shot.minimumChargeMultiplier;

  afterEach(() => {
    simulation?.dispose();
    simulation = undefined;
  });

  it.each(["deuce", "ad"] as const)("launches from the %s stance without an immediate out", async side => {
    simulation = await MatchBallSimulation.create();
    const sign = side === "deuce" ? 1 : -1;
    const x = sign * trainingDefaults.court.singlesWidth / 4 - serveStance.contact.x;
    const result = simulation.launch("player1", { x, z: serveStance.z }, { x: -sign, z: -5 }, 16, side);
    expect(result.launched).toBe(true);
    const start = simulation.getSnapshot().position;
    expect(start.z).toBeCloseTo(serveStance.z + serveStance.contact.z);
    expect(start.z).toBeLessThan(trainingDefaults.court.length / 2);
    expect(start.x - x).toBeCloseTo(serveStance.contact.x);
    let ball = simulation.step();
    expect(ball.active).toBe(true);
    for (let i = 0; i < 240 && ball.event === "flying"; i++) ball = simulation.step();
    expect(ball.event).toBe("bounce");
    expect(ball.position.x * sign).toBeLessThan(0);
    expect(ball.position.z).toBeLessThan(0);
  });

  it("discards the interrupted rally before a fresh serve", async () => {
    simulation = await MatchBallSimulation.create();
    expect(simulation.launch("player1", { x: 2.3, z: serveStance.z }).launched).toBe(true);
    simulation.step(6);
    simulation.resetPoint();
    expect(simulation.getSnapshot()).toMatchObject({
      active: false, event: "waiting", lastHitter: null, curved: false, poisoned: false,
      velocity: { x: 0, y: 0, z: 0 },
    });
    expect(simulation.launch("player1", { x: 2.3, z: serveStance.z }).launched).toBe(true);
  });

  it("launches a server-generated shot into the opponent half", async () => {
    simulation = await MatchBallSimulation.create();

    const result = simulation.launch("player1", { x: 2.3, z: serveStance.z });

    expect(result.launched).toBe(true);
    expect(simulation.getSnapshot()).toMatchObject({ active: true, event: "flying", lastHitter: "player1" });
    if (result.launched) expect(result.velocity.z).toBeLessThan(0);
  });

  it("advances ball physics at one fifth real-time during Time Slow", async () => {
    simulation = await MatchBallSimulation.create();
    simulation.launch("player1", { x: 2.3, z: serveStance.z });
    const before = simulation.getSnapshot();
    const after = simulation.step(1, 0.2);
    expect(Math.abs(after.position.z - before.position.z)).toBeLessThan(0.06);
    expect(Math.abs(after.position.z - before.position.z)).toBeGreaterThan(0);
  });

  it.each(["player1", "player2"] as const)("mirrors the service box after switching ends for %s", async id => {
    simulation = await MatchBallSimulation.create();
    simulation.endsSwapped = true;
    const side = id === "player1" ? -1 : 1;
    const result = simulation.launch(id, { x: side * 2.3, z: side * serveStance.z }, { x: 0, z: -8 }, lowServeSpeed);
    expect(result.launched).toBe(true);
    if (result.launched) expect(result.velocity.z * side).toBeLessThan(0);
    let ball = simulation.getSnapshot();
    for (let i = 0; i < 240 && ball.event === "flying"; i++) ball = simulation.step();
    expect(ball.event).toBe("bounce");
    expect(ball.position.x * side).toBeLessThan(0);
    expect(ball.position.z * side).toBeLessThan(0);
    expect(ball.lastHitter).toBe(id);
  });

  it("mirrors the second player's shot back through canonical coordinates", async () => {
    simulation = await MatchBallSimulation.create();

    const result = simulation.launch("player2", { x: -2.3, z: -serveStance.z });

    expect(result.launched).toBe(true);
    if (result.launched) expect(result.velocity.z).toBeGreaterThan(0);
    expect(simulation.getSnapshot().lastHitter).toBe("player2");
  });

  it("still calls a fault when a short serve cannot clear the net from the baseline", async () => {
    simulation = await MatchBallSimulation.create();
    const shot = simulation.launch("player1", { x: 2.3, z: serveStance.z }, { x: 0, z: -8 }, 11);
    expect(shot.launched).toBe(true);
    let ball = simulation.step();
    for (let i = 0; i < 240 && ball.active; i++) ball = simulation.step();
    expect(ball.event).toBe("serve_fault");
    expect(Math.abs(ball.position.z)).toBeLessThan(trainingDefaults.court.netClearance);
  });

  it("keeps a low-power serve inside the selected diagonal service box", async () => {
    simulation = await MatchBallSimulation.create();

    const result = simulation.launch("player1", { x: 2.3, z: serveStance.z }, { x: 0, z: -8 }, lowServeSpeed);

    expect(result.launched).toBe(true);
    if (result.launched) expect(result.velocity.z).toBeLessThan(0);
    let snapshot = simulation.getSnapshot();
    for (let index = 0; index < 1_500 && snapshot.active && snapshot.event !== "bounce"; index += 1) {
      snapshot = simulation.step(1);
    }
    expect(snapshot.event).toBe("bounce");
    expect(snapshot.active).toBe(true);
    expect(snapshot.position.x).toBeLessThan(0);
    expect(snapshot.position.z).toBeGreaterThan(-6.6);
    expect(snapshot.position.z).toBeLessThan(-0.5);
  });

  it("mirrors the target service box when the server changes court side", async () => {
    simulation = await MatchBallSimulation.create();

    const result = simulation.launch("player1", { x: -3.2, z: serveStance.z }, { x: 0, z: -4 }, 20, "ad");
    expect(result.launched).toBe(true);

    let snapshot = simulation.getSnapshot();
    for (let index = 0; index < 1_500 && snapshot.active && snapshot.event !== "bounce"; index += 1) {
      snapshot = simulation.step(1);
    }
    expect(snapshot.event).toBe("bounce");
    expect(snapshot.position.x).toBeGreaterThan(0);
    expect(snapshot.position.z).toBeGreaterThan(-6.6);
    expect(snapshot.position.z).toBeLessThan(-0.5);
  });

  it("rejects a launch outside racket reach and detects a terminal contact", async () => {
    simulation = await MatchBallSimulation.create();
    const first = simulation.launch("player1", { x: 2.3, z: serveStance.z });
    expect(first.launched).toBe(true);
    expect(simulation.launch("player2", { x: 0, z: -9.4 })).toEqual({
      launched: false,
      reason: "ball_out_of_reach",
    });

    let snapshot = simulation.getSnapshot();
    for (let index = 0; index < 1_500 && snapshot.active && snapshot.event !== "bounce"; index += 1) {
      snapshot = simulation.step(1);
    }

    expect(snapshot.event).toBe("bounce");
    expect(snapshot.active).toBe(true);
    for (let index = 0; index < 100 && snapshot.active; index += 1) snapshot = simulation.step(8);
    expect(snapshot.event).toBe("double_bounce");
    expect(snapshot.active).toBe(false);
    expect(["net", "double_bounce", "out"]).toContain(snapshot.event);
  });
});
