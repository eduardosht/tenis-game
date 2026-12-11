import { afterEach, describe, expect, it } from "vitest";
import { createPhysicsWorld } from "./index.js";
import { loadRapier } from "./rapier.js";

const worlds: Awaited<ReturnType<typeof createPhysicsWorld>>[] = [];

afterEach(() => {
  for (const world of worlds.splice(0)) {
    world.free();
  }
});

describe("Rapier WebAssembly initialization", () => {
  it("initializes before concurrently created worlds take their first step", async () => {
    const [rapier, concurrentRapier] = await Promise.all([loadRapier(), loadRapier()]);
    expect(concurrentRapier).toBe(rapier);

    const createdWorlds = await Promise.all([
      createPhysicsWorld({ x: 0, y: 0, z: 0 }),
      createPhysicsWorld({ x: 0, y: 0, z: 0 }),
    ]);
    worlds.push(...createdWorlds);

    expect(() => {
      for (const world of createdWorlds) {
        world.step();
      }
    }).not.toThrow();
  });
});
