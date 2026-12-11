import { createServer as createHttpServer } from "node:http";
import { describe, expect, it } from "vitest";
import { createGameServer } from "./game-server.js";

describe("game server configuration", () => {
  it("registers the private match room", () => {
    const gameServer = createGameServer(createHttpServer());

    expect(gameServer["~rooms"]).toHaveProperty("match");
  });
});
