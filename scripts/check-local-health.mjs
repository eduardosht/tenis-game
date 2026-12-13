// Bounded local HTTP probe. Run with the game server listening on its default port.
const times = [];
const port = Number(process.argv[2] ?? 2567);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Porta inválida");
const url = `http://127.0.0.1:${port}/health`;
async function worker() {
  for (let i = 0; i < 10; i++) {
    const start = performance.now();
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!response.ok || (await response.json()).status !== "ok") throw new Error("Servidor indisponível");
    times.push(performance.now() - start);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
times.sort((a, b) => a - b);
const percentile = p => Number(times[Math.ceil(times.length * p) - 1].toFixed(2));
console.log(JSON.stringify({ requests: times.length, concurrency: 4, p50Ms: percentile(.5), p95Ms: percentile(.95), maxMs: percentile(1) }));
