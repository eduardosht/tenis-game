import { monitorEventLoopDelay, performance } from "node:perf_hooks";
import { availableParallelism, loadavg } from "node:os";

// Process-wide aggregates only. No account, room, address or session identifiers.
export function createPingMetrics() {
  let samples = 0, maxMs = 0, elevated = 0, high = 0, timeouts = 0;
  return {
    record(ms: number) {
      if (ms < 0) { timeouts++; return; }
      samples++;
      maxMs = Math.max(ms, maxMs);
      if (ms >= 200) high++;
      else if (ms >= 100) elevated++;
    },
    take() {
      const result = { samples, maxMs, elevated, high, timeouts };
      samples = maxMs = elevated = high = timeouts = 0;
      return result;
    },
  };
}

export const pingMetrics = createPingMetrics();

export function startPerformanceLog() {
  const delay = monitorEventLoopDelay({ resolution: 10 });
  delay.enable();
  let previousCpu = process.cpuUsage();
  let previousTime = performance.now();
  let previousLoop = performance.eventLoopUtilization();
  const timer = setInterval(() => {
    const now = performance.now();
    const elapsed = now - previousTime;
    const cpu = process.cpuUsage();
    const loop = performance.eventLoopUtilization();
    const usedUs = cpu.user + cpu.system - previousCpu.user - previousCpu.system;
    const ping = pingMetrics.take();
    const maxMs = Math.round(delay.max / 1e6);
    if (ping.samples || ping.timeouts || maxMs >= 50) {
      console.info(JSON.stringify({
        event: "match_performance", windowMs: Math.round(elapsed),
        cpuPct: Math.round(usedUs / (elapsed * 10)),
        rssMiB: Math.round(process.memoryUsage.rss() / 1048576),
        vcpus: availableParallelism(), load1: loadavg()[0],
        loopBusyPct: Math.round(performance.eventLoopUtilization(loop, previousLoop).utilization * 100),
        loopP99Ms: Math.round(delay.percentile(99) / 1e6), loopMaxMs: maxMs, ping,
      }));
    }
    previousTime = now;
    previousCpu = cpu;
    previousLoop = loop;
    delay.reset();
  }, 15000);
  timer.unref();
  return () => { clearInterval(timer); delay.disable(); };
}
