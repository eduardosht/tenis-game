import type { Server as HttpServer } from "node:http";
import { createEndpoint, createRouter, defineServer } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { startPerformanceLog } from "./match-performance.js";
import { matchRoomDefinition } from "./match-room.js";

export const MAX_WEBSOCKET_MESSAGE_BYTES = 4 * 1_024;
const routes = createRouter({
  health: createEndpoint("/health", { method: "GET" }, async () => new Response(
    JSON.stringify({ status: "ok" }),
    { headers: { "content-type": "application/json; charset=utf-8" } },
  )),
});

export function createGameServer(httpServer: HttpServer) {
  httpServer.once("listening", () => httpServer.once("close", startPerformanceLog()));
  return defineServer({
    transport: new WebSocketTransport({
      server: httpServer,
      maxPayload: MAX_WEBSOCKET_MESSAGE_BYTES,
    }),
    rooms: { match: matchRoomDefinition },
    routes,
  });
}
