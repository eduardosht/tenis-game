import type { IncomingMessage, ServerResponse } from "node:http";

export function handleHealthRequest(
  request: IncomingMessage,
  response: ServerResponse,
): boolean {
  if (request.method !== "GET" || request.url !== "/health") {
    return false;
  }

  response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify({ status: "ok" }));
  return true;
}
