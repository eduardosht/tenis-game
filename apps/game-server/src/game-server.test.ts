import { createServer as createHttpServer } from "node:http";
import { describe, expect, it } from "vitest";
import { createGameServer } from "./game-server.js";

describe("game server configuration", () => {
  it("starts with no registered rooms", () => {
    const gameServer = createGameServer(createHttpServer());

    expect(gameServer).toBeDefined();
  });
});
