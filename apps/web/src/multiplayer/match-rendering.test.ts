import { expect, it } from "vitest";
import { createQualityMonitor, visibleSeats } from "./match-rendering";
import { pingLevel } from "./MatchPing";

it("uses inclusive 100 and 200 ms boundaries and a neutral state without data", () => {
  expect([-1, NaN, 1, 99, 100, 199, 200, 500].map(pingLevel)).toEqual([
    "pending", "pending", "good", "good", "elevated", "elevated", "high", "high",
  ]);
});

it("only drops detail for sustained slow frames, with gradual recovery", () => {
  const sample = createQualityMonitor();
  let compact = false;
  for (let i = 0; i < 100; i++) expect(sample(1 / 25, true)).toBe(false);
  expect(sample(3, false)).toBe(false);
  for (let i = 0; i < 49; i++) expect(sample(1 / 25, false)).toBe(false);
  for (let i = 0; i < 4; i++) compact = sample(1 / 25, false);
  expect(compact).toBe(true);
  for (let i = 0; i < 600; i++) expect(sample(1 / 60, false)).toBe(true);
  for (let i = 0; i < 180; i++) compact = sample(1 / 60, false);
  expect(compact).toBe(false);
});

it("keeps the visible crowd and accounts for the aspect of the online camera", () => {
  const narrow = visibleSeats(4 / 3), wide = visibleSeats(21 / 9);
  expect(narrow({ x: 0, y: 2, z: -17 })).toBe(true);
  expect(wide({ x: 19, y: 4, z: 15 })).toBe(false);
  const side = { x: 13, y: 3, z: 6 };
  expect(narrow(side)).toBe(false);
  expect(wide(side)).toBe(true);
});
