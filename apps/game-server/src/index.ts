import { createServer } from "node:http";
import { createGameServer } from "./game-server.js";

const port = Number(process.env.PORT ?? 2567);

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("PORT deve ser um inteiro entre 1 e 65535.");
}

const httpServer = createServer();

const gameServer = createGameServer(httpServer);

async function start(): Promise<void> {
  await gameServer.listen(port);
  console.info(`Tennis Duel server listening on port ${port}`);
}

void start().catch((error: unknown) => {
  console.error("Failed to start Tennis Duel server", error);
  process.exitCode = 1;
});
