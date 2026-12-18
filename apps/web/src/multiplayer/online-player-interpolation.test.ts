import { describe, expect, it } from "vitest";
import { OnlinePlayerInterpolator } from "./online-player-interpolation.js";

describe("OnlinePlayerInterpolator", () => {
  it("renders between authoritative player snapshots at display-frame times", () => {
    const interpolation = new OnlinePlayerInterpolator();
    interpolation.push(30, { x: 0, z: 4 }, 0);
    interpolation.push(32, { x: 1, z: 2 }, 1_000 / 30);

    expect(interpolation.sample(1_000 / 30)).toEqual({ x: 0, z: 4 });
    expect(interpolation.sample(1_000 / 30 + 1_000 / 120)).toEqual({ x: 0.25, z: 3.5 });
    expect(interpolation.sample(1_000 / 30 + 1_000 / 60)).toEqual({ x: 0.5, z: 3 });
  });

  it("replaces a same-tick sample when an immediate server update corrects its position", () => {
    const interpolation = new OnlinePlayerInterpolator();
    interpolation.push(30, { x: 0, z: 0 }, 0);
    interpolation.push(32, { x: 1, z: 0 }, 1_000 / 30);
    interpolation.push(32, { x: 2, z: 0 }, 40);

    expect(interpolation.sample(40 + 2_000 / 60)).toEqual({ x: 2, z: 0 });
  });

  it("ignores out-of-order snapshots and caps short extrapolation during network jitter", () => {
    const interpolation = new OnlinePlayerInterpolator();
    interpolation.push(30, { x: 0, z: 0 }, 0);
    interpolation.push(32, { x: 1, z: 0 }, 1_000 / 30);
    interpolation.push(31, { x: 99, z: 0 }, 40);

    expect(interpolation.sample(1_000 / 30 + 3_000 / 60)).toEqual({ x: 1.5, z: 0 });
    expect(interpolation.sample(1_000 / 30 + 20_000 / 60)).toEqual({ x: 4, z: 0 });
  });

  it("does not rewind remote movement when a delayed snapshot arrives", () => {
    const interpolation = new OnlinePlayerInterpolator();
    const firstReceivedAt = 0;
    const secondReceivedAt = 1_000 / 30;
    const delayedReceivedAt = secondReceivedAt + 50;
    interpolation.push(30, { x: 0, z: 0 }, firstReceivedAt);
    interpolation.push(32, { x: 0.24, z: 0 }, secondReceivedAt);

    const beforeDelayedSnapshot = interpolation.sample(delayedReceivedAt);
    interpolation.push(34, { x: 0.48, z: 0 }, delayedReceivedAt);
    const afterDelayedSnapshot = interpolation.sample(delayedReceivedAt);

    expect(afterDelayedSnapshot).toEqual(beforeDelayedSnapshot);
    expect(interpolation.sample(delayedReceivedAt + 1_000 / 60)?.x).toBeCloseTo(0.48, 6);
  });
});
