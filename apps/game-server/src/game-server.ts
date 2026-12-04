import type { Server as HttpServer } from "node:http";
import { defineServer } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";

export function createGameServer(httpServer: HttpServer) {
  return defineServer({
    transport: new WebSocketTransport({ server: httpServer }),
    rooms: {},
  });
}
