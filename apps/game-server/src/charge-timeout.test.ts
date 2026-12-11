import { describe, expect, it } from "vitest";
import { hasChargeTimedOut } from "./charge-timeout.js";

describe("hasChargeTimedOut", () => {
  it("keeps a charge active through its allowed hold duration", () => {
    expect(hasChargeTimedOut(1_000, 7_000, 6_000)).toBe(false);
  });

  it("expires a charge after the allowed hold duration", () => {
    expect(hasChargeTimedOut(1_000, 7_001, 6_000)).toBe(true);
  });

  it("ignores invalid or non-monotonic server times", () => {
    expect(hasChargeTimedOut(Number.NaN, 5_000, 6_000)).toBe(false);
    expect(hasChargeTimedOut(5_001, 5_000, 6_000)).toBe(false);
  });
});
