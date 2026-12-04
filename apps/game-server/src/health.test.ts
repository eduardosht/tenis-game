import { createServer } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { handleHealthRequest } from "./health.js";

const servers: ReturnType<typeof createServer>[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        }),
    ),
  );
});

describe("health endpoint", () => {
  it("returns a healthy response for GET /health", async () => {
    const server = createServer((request, response) => {
      if (!handleHealthRequest(request, response)) {
        response.writeHead(404).end();
      }
    });
    servers.push(server);
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Could not read test server address.");
    }

    const response = await fetch(`http://127.0.0.1:${address.port}/health`);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  it("does not handle other paths or methods", () => {
    const request = { method: "POST", url: "/health" } as never;
    const response = {} as never;

    expect(handleHealthRequest(request, response)).toBe(false);
    expect(handleHealthRequest({ method: "GET", url: "/" } as never, response)).toBe(
      false,
    );
  });
});
