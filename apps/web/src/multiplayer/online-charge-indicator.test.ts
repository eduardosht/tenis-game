import { describe, expect, it } from "vitest";
import { isProjectedPointVisible, projectToViewport } from "./online-charge-indicator.js";

describe("online charge indicator projection", () => {
  it("maps normalized device coordinates to the canvas viewport", () => {
    expect(projectToViewport(0, 0, 800, 600)).toEqual({ x: 400, y: 300 });
    expect(projectToViewport(-1, 1, 800, 600)).toEqual({ x: 0, y: 0 });
    expect(projectToViewport(1, -1, 800, 600)).toEqual({ x: 800, y: 600 });
  });

  it("rejects invalid viewport sizes and hides projected points outside the view", () => {
    expect(projectToViewport(0, 0, 0, 600)).toBeNull();
    expect(isProjectedPointVisible(0, 0, 0)).toBe(true);
    expect(isProjectedPointVisible(1.01, 0, 0)).toBe(false);
    expect(isProjectedPointVisible(0, 0, 1.1)).toBe(false);
  });
});
