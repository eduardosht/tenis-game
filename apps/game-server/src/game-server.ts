import type { Server as HttpServer } from "node:http";
import { defineServer } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { matchRoomDefinition } from "./match-room.js";

export const MAX_WEBSOCKET_MESSAGE_BYTES = 4 * 1_024;

export function createGameServer(httpServer: HttpServer) {
  return defineServer({
    transport: new WebSocketTransport({
      server: httpServer,
      maxPayload: MAX_WEBSOCKET_MESSAGE_BYTES,
    }),
    rooms: { match: matchRoomDefinition },
  });
}
