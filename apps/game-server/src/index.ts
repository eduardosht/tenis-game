import { createServer } from "node:http";
import { defineServer } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { handleHealthRequest } from "./health.js";

const port = Number(process.env.PORT ?? 2567);

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("PORT deve ser um inteiro entre 1 e 65535.");
}

const httpServer = createServer((request, response) => {
  if (handleHealthRequest(request, response)) {
    return;
  }

  response.writeHead(404, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify({ error: "not_found" }));
});

const gameServer = defineServer({
  transport: new WebSocketTransport({ server: httpServer }),
});

async function start(): Promise<void> {
  await gameServer.listen(port);
  console.info(`Tennis Duel server listening on port ${port}`);
}

void start().catch((error: unknown) => {
  console.error("Failed to start Tennis Duel server", error);
  process.exitCode = 1;
});
