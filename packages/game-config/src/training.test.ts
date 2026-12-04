import { describe, expect, it } from "vitest";
import { trainingDefaults, withLauncherSpeed } from "./training.js";

describe("provisional training configuration", () => {
  it("keeps prototype values marked as provisional and exposes only launcher speed", () => {
    const adjusted = withLauncherSpeed(18);

    expect(trainingDefaults.prototypeOnly).toBe(true);
    expect(adjusted.ball.launcher.speed).toBe(18);
    expect(adjusted.player).toEqual(trainingDefaults.player);
    expect(adjusted.physics).toEqual(trainingDefaults.physics);
  });

  it("rejects launcher speeds outside the configured range", () => {
    expect(() => withLauncherSpeed(Number.NaN)).toThrow(RangeError);
    expect(withLauncherSpeed(trainingDefaults.ball.launcher.minSpeed).ball.launcher.speed).toBe(12.5);
    expect(() => withLauncherSpeed(trainingDefaults.ball.launcher.minSpeed - 0.1)).toThrow(
      RangeError,
    );
    expect(() => withLauncherSpeed(trainingDefaults.ball.launcher.maxSpeed + 0.1)).toThrow(
      RangeError,
    );
  });
});
