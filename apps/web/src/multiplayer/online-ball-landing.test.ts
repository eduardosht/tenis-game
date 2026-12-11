import { describe, expect, it } from "vitest";
import { trainingDefaults } from "@tennis-duel/game-config";
import { predictOnlineBallLanding } from "./online-ball-landing";

describe("predictOnlineBallLanding", () => {
  it("returns a landing point inside the playable singles court", () => {
    const prediction = predictOnlineBallLanding(
      { x: 0, y: 1, z: 8 },
      { x: 0, y: 2, z: -8 },
    );

    expect(prediction).not.toBeNull();
    expect(Math.abs(prediction!.x)).toBeLessThanOrEqual(trainingDefaults.court.singlesWidth / 2);
    expect(Math.abs(prediction!.z)).toBeLessThanOrEqual(trainingDefaults.court.length / 2);
  });

  it("hides a predicted landing outside the singles boundary", () => {
    expect(predictOnlineBallLanding(
      { x: 0, y: 1, z: 8 },
      { x: 20, y: 2, z: -8 },
    )).toBeNull();
  });

  it("returns no landing for invalid physics or a ball below the court", () => {
    expect(predictOnlineBallLanding(
      { x: 0, y: Number.NaN, z: 8 },
      { x: 0, y: 2, z: -8 },
    )).toBeNull();
    expect(predictOnlineBallLanding(
      { x: 0, y: trainingDefaults.ball.radius - 0.1, z: 8 },
      { x: 0, y: 2, z: -8 },
    )).toBeNull();
  });
});
