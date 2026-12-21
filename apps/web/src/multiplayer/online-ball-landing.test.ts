import { describe, expect, it } from "vitest";
import { hasOnlineLanding } from "./online-ball-landing";

describe("authoritative online landing", () => {
  const flight = { active: true, event: "flying", landingX: 1, landingZ: -5 };
  it("shows the same target regardless of rendered position, speed or side", () => {
    for (const vx of [-8, 0, 20]) {
      const ball = { ...flight, vx, x: 2 * vx };
      expect(hasOnlineLanding(ball)).toBe(true);
      expect(hasOnlineLanding({ ...ball, landingZ: 5 })).toBe(true);
    }
  });

  it("hides missing, out-of-court, bounced and terminal targets", () => {
    for (const change of [
      { landingX: NaN }, { landingX: 6 }, { landingZ: 14 }, { landingZ: 0 },
      { event: "bounce" }, { active: false },
    ]) expect(hasOnlineLanding({ ...flight, ...change })).toBe(false);
  });
});
