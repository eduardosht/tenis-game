import { createServer } from "node:http";
import { handleHealthRequest } from "./health.js";
import { createGameServer } from "./game-server.js";

const port = Number(process.env.PORT ?? 2567);

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("PORT deve ser um inteiro entre 1 e 65535.");
}

const httpServer = createServer((request, response) => {
  // Colyseus registers its async matchmaking router before this listener.
  // Do not send a fallback response here: it would race the room-creation
  // handler and return a premature 404 for valid matchmaking requests.
  handleHealthRequest(request, response);
});

const gameServer = createGameServer(httpServer);

async function start(): Promise<void> {
  await gameServer.listen(port);
  console.info(`Tennis Duel server listening on port ${port}`);
}

void start().catch((error: unknown) => {
  console.error("Failed to start Tennis Duel server", error);
  process.exitCode = 1;
});
