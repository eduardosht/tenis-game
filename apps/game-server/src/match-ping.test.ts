import { EventEmitter } from "node:events";
import { afterEach, expect, it, vi } from "vitest";
import { createPingMetrics } from "./match-performance.js";
import { watchMatchPing } from "./match-ping.js";

afterEach(() => vi.useRealTimers());

it("pairs socket replies, ignores heartbeat and late frames, and releases the watcher", () => {
  vi.useFakeTimers();
  const socket = Object.assign(new EventEmitter(), { ping: vi.fn<(data: Buffer) => void>() });
  const player = { pingMs: 42 };
  const stop = watchMatchPing(socket, player);
  expect(player.pingMs).toBe(-1);
  const first = socket.ping.mock.calls[0]![0];
  vi.advanceTimersByTime(144);
  socket.emit("pong", Buffer.alloc(0));
  expect(player.pingMs).toBe(-1);
  socket.emit("pong", first);
  expect(player.pingMs).toBe(144);
  vi.advanceTimersByTime(4000);
  socket.emit("pong", socket.ping.mock.calls[1]![0]);
  expect(player.pingMs).toBe(-1);
  socket.emit("pong", socket.ping.mock.calls[2]![0]);
  expect(player.pingMs).toBe(144);
  stop();
  vi.advanceTimersByTime(2000);
  expect(player.pingMs).toBe(-1);
  expect(socket.listenerCount("pong")).toBe(0);
  expect(socket.ping).toHaveBeenCalledTimes(3);
});

it("aggregates ping spikes and timeouts without session data and resets every window", () => {
  const metrics = createPingMetrics();
  for (const ms of [32, 99, 100, 199, 200, 270, -1]) metrics.record(ms);
  expect(metrics.take()).toEqual({ samples: 6, elevated: 2, high: 2, maxMs: 270, timeouts: 1 });
  expect(metrics.take()).toEqual({ samples: 0, elevated: 0, high: 0, maxMs: 0, timeouts: 0 });
});
