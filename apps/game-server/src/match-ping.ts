import { randomBytes } from "node:crypto";
import type { Client } from "@colyseus/core";
import { pingMetrics } from "./match-performance.js";

// Measure the match socket itself. Browsers answer WS control frames even
// when the main thread is busy. Ignore the transport's separate empty heartbeat.
export function watchMatchPing(socket: Client["ref"], player: { pingMs: number }) {
  player.pingMs = -1;
  if (!("ping" in socket) || typeof socket.ping !== "function") return () => {};
  const send = socket.ping.bind(socket);
  let pending: Buffer | undefined;
  let sentAt = 0;
  function probe() {
    if (pending) {
      player.pingMs = -1;
      pingMetrics.record(-1);
    }
    pending = randomBytes(8);
    sentAt = performance.now();
    send(pending);
  }
  function onPong(data: Buffer) {
    if (!pending || !pending.equals(data)) return;
    pending = undefined;
    player.pingMs = Math.max(1, Math.round(performance.now() - sentAt));
    pingMetrics.record(player.pingMs);
  }
  socket.on("pong", onPong);
  const timer = setInterval(probe, 2000);
  timer.unref();
  probe();
  return () => {
    clearInterval(timer);
    socket.off("pong", onPong);
    player.pingMs = -1;
  };
}
