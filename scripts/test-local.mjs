import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const baseURL = "http://127.0.0.1:5196";
const endpoint = "http://127.0.0.1:2583";
const servers = [];
async function start(cwd, args, env, url) {
  const child = spawn(process.execPath, args, {
    cwd, stdio: "inherit", env: { ...process.env, ...env },
  });
  servers.push(child);
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error("Falha ao iniciar " + cwd);
    await sleep(150);
    const response = await fetch(url, { signal: AbortSignal.timeout(500) }).catch(() => null);
    if (response?.ok && child.exitCode === null) return;
  }
  throw new Error("Timeout em " + url);
}
async function run(args) {
  const child = spawn(process.execPath, args, {
    stdio: "inherit", env: { ...process.env, PLAYWRIGHT_BASE_URL: baseURL, LOCAL_MATCH_PROBE: endpoint },
  });
  return new Promise(resolve => child.once("exit", code => resolve(code ?? 1)));
}

try {
  await start("apps/game-server", ["--import", "tsx", "src/index.ts"],
    { PORT: "2583", TSX_TSCONFIG_PATH: "tsconfig.runtime.json" }, endpoint + "/health");
  await start("apps/web", ["node_modules/vite/bin/vite.js", "--configLoader", "native",
    "--host", "127.0.0.1", "--port", "5196", "--strictPort", "--bypass-lock"],
    { VITE_GAME_SERVER_URL: endpoint, VITE_E2E_FAST_RENDER: "1" }, baseURL);
  process.exitCode = await run(["scripts/check-local-health.mjs", "2583"]) ||
    await run(["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)]);
} finally {
  for (const child of servers) child.kill();
}
