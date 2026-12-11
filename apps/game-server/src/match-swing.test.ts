import { describe, expect, it } from "vitest";
import { getContactElapsedSeconds, resolveSwingContact } from "./match-swing.js";

const timing = {
  idealContactSeconds: 0.16,
  perfectWindowSeconds: 0.07,
  goodWindowSeconds: 0.16,
};

describe("resolveSwingContact", () => {
  it("classifies an early contact inside the good window as good", () => {
    expect(resolveSwingContact(0.04, true, timing)).toEqual({ kind: "contact", quality: "Good" });
  });

  it("marks a contact near the ideal time as perfect", () => {
    expect(resolveSwingContact(0.16, true, timing)).toEqual({ kind: "contact", quality: "Perfect" });
  });

  it("accepts a later contact as good while the ball remains reachable", () => {
    expect(resolveSwingContact(0.29, true, timing)).toEqual({ kind: "contact", quality: "Good" });
  });

  it("waits for the ball until the good window expires, then misses", () => {
    expect(resolveSwingContact(0.25, false, timing)).toEqual({ kind: "waiting" });
    expect(resolveSwingContact(0.33, false, timing)).toEqual({ kind: "miss" });
  });
});

describe("getContactElapsedSeconds", () => {
  it("uses the measured contact fraction within the current server step", () => {
    expect(getContactElapsedSeconds(0.17, 0.5, 1 / 60)).toBeCloseTo(0.17 - 1 / 120);
    expect(getContactElapsedSeconds(0.17, 0, 1 / 60)).toBeCloseTo(0.17 - 1 / 60);
    expect(getContactElapsedSeconds(0.17, 1, 1 / 60)).toBe(0.17);
  });

  it("rejects invalid timing fractions and step durations", () => {
    expect(getContactElapsedSeconds(0.17, -0.1, 1 / 60)).toBeNull();
    expect(getContactElapsedSeconds(0.17, 1.1, 1 / 60)).toBeNull();
    expect(getContactElapsedSeconds(Number.NaN, 0.5, 1 / 60)).toBeNull();
    expect(getContactElapsedSeconds(0.17, 0.5, -1)).toBeNull();
  });
});
