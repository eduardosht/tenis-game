import { describe, expect, it } from "vitest";
import { checkGameplayInputPolicy } from "./gameplay-input-policy.js";

describe("checkGameplayInputPolicy", () => {
  it("allows movement during a point break and cancellation throughout the match", () => {
    for (const phase of ["between-points", "between-games", "between-sets"]) {
      expect(checkGameplayInputPolicy("move", "in_progress", phase)).toEqual({ allowed: true });
    }
    expect(checkGameplayInputPolicy("chargeCancel", "in_progress", "between-points")).toEqual({ allowed: true });
    expect(checkGameplayInputPolicy("chargeCancel", "in_progress", "match-over")).toEqual({ allowed: true });
  });

  it("allows shot charging only while a point is in play", () => {
    expect(checkGameplayInputPolicy("chargeStart", "in_progress", "playing")).toEqual({ allowed: true });
    expect(checkGameplayInputPolicy("chargeRelease", "in_progress", "playing")).toEqual({ allowed: true });
    expect(checkGameplayInputPolicy("chargeStart", "in_progress", "between-points")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
    expect(checkGameplayInputPolicy("chargeRelease", "in_progress", "between-points")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
  });

  it("allows a server-validated jump only while the point is in play", () => {
    expect(checkGameplayInputPolicy("jump", "in_progress", "playing")).toEqual({ allowed: true });
    expect(checkGameplayInputPolicy("jump", "in_progress", "between-points")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
  });

  it("routes break inputs for Recovery validation and rejects post-match activation", () => {
    expect(checkGameplayInputPolicy("ability", "in_progress", "playing")).toEqual({ allowed: true });
    for (const phase of ["between-points", "between-games", "between-sets"] as const) {
      expect(checkGameplayInputPolicy("ability", "in_progress", phase)).toEqual({ allowed: true });
    }
    expect(checkGameplayInputPolicy("ability", "in_progress", "match-over")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
  });

  it("rejects gameplay inputs outside the match and actions not yet implemented online", () => {
    expect(checkGameplayInputPolicy("move", "waiting", "playing")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
    expect(checkGameplayInputPolicy("dive", "in_progress", "playing")).toEqual({
      allowed: false,
      error: "unsupported_action",
    });
    expect(checkGameplayInputPolicy("move", "in_progress", "match-over")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
    expect(checkGameplayInputPolicy("chargeStart", "in_progress", "match-over")).toEqual({
      allowed: false,
      error: "invalid_phase",
    });
  });
});
