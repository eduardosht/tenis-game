import { describe, expect, it } from "vitest";
import { getRemainingCountdownSeconds } from "./training-countdown";

describe("training countdown", () => {
  it("uses elapsed wall time so a slow render frame cannot strand the countdown", () => {
    expect(getRemainingCountdownSeconds(3, 1_000, 2_250)).toBe(1.75);
    expect(getRemainingCountdownSeconds(3, 1_000, 5_000)).toBe(0);
  });

  it("does not count time before the countdown starts", () => {
    expect(getRemainingCountdownSeconds(3, 2_000, 1_000)).toBe(3);
  });
});
