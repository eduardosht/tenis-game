import { trainingDefaults } from "@tennis-duel/game-config";
import { expect, test } from "@playwright/test";

test("dez partidas locais mantêm vinte clientes sincronizados", async ({ page }) => {
  const endpoint = process.env.LOCAL_MATCH_PROBE;
  test.skip(endpoint !== "http://127.0.0.1:2583", "Use scripts/test-local.mjs");
  await page.goto("/");
  await page.addScriptTag({ url: "/vendor/colyseus-sdk-0.18.10.js" });
  const commands = process.env.LONG_MATCH_PROBE === "1" ? 2400 : 100;
  test.setTimeout(commands * 60 + 30000);
  const results = await page.evaluate(async ({ url, commands }) => {
    const Client = window.Colyseus!.Client;
    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const rooms: ColyseusRoom[] = [];
    const errors: unknown[] = [];
    function track(room: ColyseusRoom) {
      rooms.push(room);
      room.onMessage("privateState", () => {});
      room.onMessage("roomError", message => errors.push(message));
      return room;
    }
    const start = performance.now();
    try {
      const pairs = await Promise.all(Array.from({ length: 10 }, async (_, i) => {
        const host = track(await new Client(url).create("match", {
          protocolVersion: 2, displayName: "Ana" + i,
          matchSettings: { setsPerMatch: 1, gamesPerSet: 3 },
        }));
        const guest = track(await new Client(url).joinById(host.roomId, {
          protocolVersion: 2, displayName: "Bia" + i,
        }));
        host.send("ready", { ready: true });
        guest.send("ready", { ready: true });
        while (host.state.phase !== "ready" && performance.now() - start < 8000) await wait(50);
        host.send("start", {});
        return [host, guest] as const;
      }));
      while (rooms.some(r => r.state.phase !== "in_progress") && performance.now() - start < 15000) await wait(50);
      const startupMs = Math.round(performance.now() - start);
      const ticks = rooms.map(r => r.state.serverTick);
      const moved = new Set<ColyseusRoom>();
      const startX = rooms.map(r => r.state.players.get(r.sessionId)?.x);
      for (let seq = 1; seq <= commands; seq++) {
        rooms.forEach((r, index) => {
          const x = r.state.players.get(r.sessionId)?.x;
          if (x !== undefined && Math.abs(x - startX[index]!) > 0.25) moved.add(r);
          r.send("input", { action: "move", seq, tick: r.state.serverTick, sprint: false,
            direction: { x: seq === commands ? 0 : Math.floor(seq / 10) % 2 ? -1 : 1, z: 0 },
            aim: { x: 0, z: -4 } });
        });
        await wait(50);
      }
      const initial = {
        startupMs, commands: commands * rooms.length,
        durationMs: Math.round(performance.now() - start - startupMs),
        minTicks: Math.min(...rooms.map((r, i) => r.state.serverTick - ticks[i]!)),
        held: pairs.filter(([host]) => !moved.has(host)).length, moved: moved.size, errors: errors.length,
        distinct: new Set(pairs.map(([host]) => host.roomId)).size,
        active: rooms.filter((r, i) => r.state.phase === "in_progress" && r.state.serverTick > ticks[i]!).length,
        isolated: pairs.every(([host, guest], i) => [host, guest].every(r =>
          Array.from(r.state.players.values(), p => p.displayName).sort().join() === "Ana" + i + ",Bia" + i)),
      };
      const [host, guest] = pairs[0]!;
      await guest.leave();
      rooms.splice(rooms.indexOf(guest), 1);
      const deadline = performance.now() + 3000;
      while (host.state.phase !== "interrupted" && performance.now() < deadline) await wait(50);
      return { ...initial, interrupted: host.state.phase,
        unaffected: pairs.slice(1).every(pair => pair.every(r => r.state.phase === "in_progress")) };
    } finally {
      await Promise.allSettled(rooms.map(room => room.leave()));
    }
  }, { url: endpoint!, commands });
  console.log(results);
  expect(results).toMatchObject({ errors: 0, distinct: 10, active: 20, held: 10, moved: 10, isolated: true, interrupted: "interrupted", unaffected: true });
});

test("frames Colyseus ficam abaixo de 4 KiB com latência e perda de input", async ({ page }) => {
  const endpoint = process.env.LOCAL_MATCH_PROBE;
  test.skip(endpoint !== "http://127.0.0.1:2583", "Use scripts/test-local.mjs");
  const frameSizes: number[] = [];
  let dropNextClientFrame = false;
  let droppedFrames = 0;
  const sizeOf = (message: string | Buffer) => typeof message === "string" ? Buffer.byteLength(message) : message.byteLength;
  await page.routeWebSocket("ws://127.0.0.1:2583/**", socket => {
    const server = socket.connectToServer();
    socket.onMessage(message => {
      frameSizes.push(sizeOf(message));
      if (dropNextClientFrame) {
        dropNextClientFrame = false;
        droppedFrames++;
        return;
      }
      setTimeout(() => server.send(message), 60);
    });
    server.onMessage(message => {
      frameSizes.push(sizeOf(message));
      setTimeout(() => socket.send(message), 60);
    });
  });
  await page.goto("/");
  await page.addScriptTag({ url: "/vendor/colyseus-sdk-0.18.10.js" });
  const initialX = await page.evaluate(async url => {
    const Client = window.Colyseus!.Client;
    const host = await new Client(url).create("match", {
      protocolVersion: 2, displayName: "Ana",
      matchSettings: { setsPerMatch: 1, gamesPerSet: 3 },
    });
    const guest = await new Client(url).joinById(host.roomId, { protocolVersion: 2, displayName: "Bia" });
    host.send("ready", { ready: true });
    guest.send("ready", { ready: true });
    const deadline = performance.now() + 10_000;
    while (host.state.phase !== "ready" && performance.now() < deadline) await new Promise(resolve => setTimeout(resolve, 25));
    if (host.state.phase !== "ready") throw new Error("Lobby não completou o handshake Colyseus.");
    host.send("start", {});
    while ((host.state.phase !== "in_progress" || guest.state.phase !== "in_progress") && performance.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    if (host.state.phase !== "in_progress" || guest.state.phase !== "in_progress") throw new Error("Patch de início da partida não chegou aos dois clientes.");
    (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe = { host, guest };
    return guest.state.players.get(guest.sessionId)!.x;
  }, endpoint!);
  const serveZ = await page.evaluate(() => {
    const { host, guest } = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe!;
    return [host, guest].map(room => room.state.players.get(host.sessionId)!.z);
  });
  for (const z of serveZ) expect(z).toBeGreaterThan(trainingDefaults.court.length / 2);
  expect(frameSizes.length).toBeGreaterThan(0);
  expect(Math.max(...frameSizes)).toBeLessThan(4 * 1_024);

  dropNextClientFrame = true;
  await page.evaluate(() => {
    const receiver = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe!.guest;
    receiver.send("input", { seq: 1, tick: receiver.state.serverTick, action: "move", sprint: false,
      direction: { x: 1, z: 0 }, aim: { x: 0, z: -4 } });
  });
  await page.waitForTimeout(250);
  expect(droppedFrames).toBe(1);
  const afterDroppedInput = await page.evaluate(() => {
    const receiver = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe!.guest;
    return receiver.state.players.get(receiver.sessionId)!.x;
  });
  expect(Math.abs(afterDroppedInput - initialX)).toBeLessThan(0.05);

  await page.evaluate(() => {
    const probe = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe!;
    probe.guest.send("input", { seq: 2, tick: probe.guest.state.serverTick, action: "move", sprint: false,
      direction: { x: -1, z: 0 }, aim: { x: 0, z: -4 } });
  });
  await expect.poll(() => page.evaluate(() => {
    const probe = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe!;
    return probe.guest.state.players.get(probe.guest.sessionId)!.x > 0.1 &&
      Math.abs(probe.guest.state.players.get(probe.guest.sessionId)!.x - probe.host.state.players.get(probe.guest.sessionId)!.x) < 0.05;
  }), { timeout: 5_000 }).toBe(true);
  expect(Math.max(...frameSizes)).toBeLessThan(4 * 1_024);
  const recoveredX = await page.evaluate(() => {
    const receiver = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe!.guest;
    return receiver.state.players.get(receiver.sessionId)!.x;
  });
  console.log({ frameCount: frameSizes.length, maxFrameBytes: Math.max(...frameSizes), droppedFrames, initialX, afterDroppedInput, recoveredX });
  await page.evaluate(async () => {
    const probe = (window as Window & { __transportProbe?: { host: ColyseusRoom; guest: ColyseusRoom } }).__transportProbe;
    if (probe) await Promise.all([probe.host.leave(), probe.guest.leave()]);
  });
});

for (const scenario of ["saques", "expiração", "três sets", "rally", "3 games", "6 games", "restauração"] as const) {
  test("partida online com " + scenario, async ({ page }) => {
    test.setTimeout(scenario.endsWith("games") ? 270000 : scenario === "três sets" ? 130000 : 65000);
    const endpoint = process.env.LOCAL_MATCH_PROBE;
    test.skip(endpoint !== "http://127.0.0.1:2583", "Use scripts/test-local.mjs");
    await page.goto("/");
    await page.addScriptTag({ url: "/vendor/colyseus-sdk-0.18.10.js" });
    const result = await page.evaluate(async ({ url, scenario }) => {
      const Client = window.Colyseus!.Client;
      const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
      type PrivateResources = { stamina: number; abilityCooldowns: Record<string, number> };
      const errors: unknown[] = [];
      const contacts: unknown[] = [];
      const host = await new Client(url).create("match", {
        protocolVersion: 2, displayName: "Ana",
        matchSettings: { setsPerMatch: scenario === "três sets" ? 3 : 1, gamesPerSet: scenario === "6 games" || scenario === "restauração" ? 6 : scenario === "3 games" ? 3 : 1 },
      });
      let guest = await new Client(url).joinById(host.roomId, { protocolVersion: 2, displayName: "Bia" });
      let hostResources: PrivateResources | undefined;
      let guestResources: PrivateResources | undefined;
      const until = async (predicate: () => boolean, timeout = 5000) => {
        const deadline = performance.now() + timeout;
        while (!predicate()) {
          if (performance.now() > deadline) throw new Error(JSON.stringify({
            phase: host.state.phase, event: host.state.ballEvent, score: host.state.scorePhase, errors, contacts,
          }));
          await wait(40);
        }
      };
      try {
        host.onMessage("privateState", message => { hostResources = message as PrivateResources; });
        guest.onMessage("privateState", message => { guestResources = message as PrivateResources; });
        for (const room of [host, guest]) {
          room.onMessage("privateState", () => {});
          room.onMessage("hitQuality", message => contacts.push(message));
          room.onMessage("roomError", event => errors.push(event));
          room.send("ready", { ready: true });
        }
        await until(() => host.state.phase === "ready");
        host.send("start", {});
        await until(() => guest.state.phase === "in_progress" && host.state.phase === "in_progress");
        if (scenario === "restauração") {
          let seq = 0;
          const sendHost = (action: string, extra: Record<string, unknown> = {}) => host.send("input", {
            seq: ++seq, tick: host.state.serverTick, action, ...extra,
          });
          const staminaBeforePower = hostResources!.stamina;
          sendHost("ability", { slot: 0 });
          await until(() => (hostResources?.abilityCooldowns.timeSlow ?? 0) > 0 && hostResources!.stamina <= staminaBeforePower - 75);
          const staminaAfterPower = hostResources!.stamina;
          for (let attempt = 0; attempt < 4 && host.state.scorePhase === "playing"; attempt++) {
            await until(() => host.state.scorePhase === "playing" && !host.state.ballActive, 12_000);
            sendHost("move", { direction: { x: 0, z: 0 }, sprint: false, aim: { x: -0.5, z: -5.8 } });
            sendHost("chargeStart", { shotType: "regular" });
            await wait(400);
            sendHost("chargeRelease");
            // Wait for this serve to launch before observing its outcome. The
            // previous serve_fault can remain in the replicated state while a
            // new serve is being prepared, so matching that event alone can
            // accidentally end the wait before this release is processed.
            await until(() => host.state.ballActive || host.state.scorePhase !== "playing", 12_000);
            await until(() => host.state.scorePhase !== "playing" || (!host.state.ballActive && host.state.ballEvent === "serve_fault"), 12_000);
          }
          await until(() => host.state.scorePhase !== "playing", 12_000);
          await until(() => host.state.scorePhase === "playing" && !host.state.ballActive, 12_000);
          await until(() => (hostResources?.abilityCooldowns.timeSlow ?? 0) > 0);
          const hostBefore = hostResources!;
          const guestBefore = guestResources!;
          let resumed = false;
          guest.reconnection.minUptime = 0;
          guest.onReconnect(() => { resumed = true; });
          (guest as ColyseusRoom & { connection: { close(code: number): void } }).connection.close(4010);
          await until(() => resumed && host.state.phase === "in_progress" && guest.state.phase === "in_progress", 12_000);
          await until(() => hostResources !== hostBefore && guestResources !== guestBefore);
          const restoredHost = hostResources!;
          const restoredGuest = guestResources!;
          return {
            staminaBeforePower,
            staminaAfterPower,
            staminaBeforeReconnect: [hostBefore.stamina, guestBefore.stamina],
            staminaAfterReconnect: [restoredHost.stamina, restoredGuest.stamina],
            cooldownBefore: [hostBefore.abilityCooldowns.timeSlow, guestBefore.abilityCooldowns.timeSlow],
            cooldownAfter: [restoredHost.abilityCooldowns.timeSlow, restoredGuest.abilityCooldowns.timeSlow],
            scores: [host.state.scoreP1, host.state.scoreP2], errors,
          };
        }
        if (scenario === "expiração") {
          guest.reconnection.enabled = false;
          await guest.leave(false);
          await until(() => host.state.phase === "reconnecting");
          const tick = host.state.serverTick;
          const start = performance.now();
          await until(() => host.state.phase === "completed", 34000);
          return { elapsed: performance.now() - start, frozen: tick === host.state.serverTick,
            winner: host.state.scoreWinner, errors };
        }
        if (scenario === "rally") {
          const send = (room: ColyseusRoom, seq: number, action: string) => room.send("input", {
            action, seq, tick: room.state.serverTick,
            ...(action === "chargeStart" ? { shotType: "regular" } : {}),
          });
          host.send("input", {
            action: "move", seq: 1, tick: host.state.serverTick, direction: { x: 0, z: 0 },
            sprint: false, aim: { x: -0.5, z: -5.8 },
          });
          send(host, 2, "chargeStart");
          await wait(400);
          send(host, 3, "chargeRelease");
          await until(() => guest.state.ballActive);
          const aimDeep = (room: ColyseusRoom, seq: number, x = 0, z = 0) => room.send("input", {
            seq, action: "move", tick: room.state.serverTick,
            direction: { x, z }, sprint: false, aim: { x: 0, z: -8.5 },
          });
          aimDeep(guest, 1);
          // The server starts on the deuce side and recovers to centre after contact.
          aimDeep(host, 4, -0.7, -1);
          // The receiver prepares independently while the server recovers.
          await Promise.all([
            until(() => host.state.players.get(host.sessionId)!.x < 0.25).then(() => aimDeep(host, 5)),
            (async () => {
              await until(() => guest.state.ballZ < 1);
              send(guest, 2, "chargeStart");
              await until(() => guest.state.ballZ < -4);
              send(guest, 3, "chargeRelease");
            })(),
          ]);
          await until(() => host.state.ballVz > 0 && guest.state.ballVz > 0);
          await until(() => host.state.ballZ > -1);
          send(host, 6, "chargeStart");
          await until(() => host.state.ballZ > 4);
          send(host, 7, "chargeRelease");
          await until(() => guest.state.ballVz < 0 && host.state.ballVz < 0);
          await until(() => guest.state.ballZ < 0 && host.state.ballZ < 0);
          return { rally: true, errors };
        }
        if (scenario.endsWith("games")) {
          const target = Number.parseInt(scenario);
          const seq = new Map<ColyseusRoom, number>();
          const send = (room: ColyseusRoom, action: string, depth = 0, x = 0, moveX = 0, moveZ = 0) => {
            const next = (seq.get(room) ?? 0) + 1;
            seq.set(room, next);
            room.send("input", { action, seq: next, tick: room.state.serverTick,
              ...(action === "chargeStart" ? { shotType: "regular" } : {}),
              ...(action === "move" ? { direction: { x: moveX, z: moveZ }, sprint: false, aim: { x, z: depth } } : {}),
            });
          };
          let games = 0;
          let returns = 0;
          let points = 0;
          while (host.state.phase !== "completed" && points++ < 60) {
            await until(() => host.state.scorePhase === "playing" && guest.state.scorePhase === "playing", 10000);
            const server = games % 2 === 0 ? host : guest;
            const swapped = Math.ceil(games / 2) % 2 === 1;
            const side = swapped ? -1 : 1;
            for (const room of [host, guest]) {
              if (room.state.endsSwapped !== swapped ||
                  room.state.servingPlayer !== (server === host ? "player1" : "player2") ||
                  !(room.state.players.get(host.sessionId)!.z * side > 0) ||
                  !(room.state.players.get(guest.sessionId)!.z * side < 0)) {
                throw new Error("Troca de lado ou sacador incorreta no game " + (games + 1));
              }
            }
            for (let attempt = 0; attempt < 2; attempt++) {
              send(server, "move", -5.8, server.state.serveSide === "deuce" ? -0.5 : 0.5);
              send(server, "chargeStart");
              await wait(400);
              send(server, "chargeRelease");
              await until(() => host.state.ballActive);
              if (server === guest) {
                const localX = () => host.state.players.get(host.sessionId)!.x * side;
                if (Math.abs(localX()) > 0.3) {
                  send(host, "move", -8.5, 0, -Math.sign(localX()));
                  await until(() => Math.abs(localX()) < 0.3 || !host.state.ballActive);
                }
                send(host, "move", -8.5);
                await until(() => host.state.ballZ * side > -1 || !host.state.ballActive);
                if (host.state.ballActive) {
                  send(host, "chargeStart");
                  await until(() => host.state.ballZ * side > 4 || !host.state.ballActive);
                  send(host, host.state.ballActive ? "chargeRelease" : "chargeCancel");
                  await until(() => host.state.ballVz * side < 0 || !host.state.ballActive);
                  if (host.state.ballActive) returns++;
                }
              }
              await until(() => !host.state.ballActive);
              if (host.state.scorePhase !== "playing") break;
            }
            if (host.state.scorePhase === "between-games" || host.state.phase === "completed") games++;
            if (server === host && host.state.scorePhase === "between-games") {
              // Step into the court to receive after the change of ends.
              send(host, "move", -8.5, 0, 0, -1);
              await until(() => Math.abs(host.state.players.get(host.sessionId)!.z) <= 9.6);
              send(host, "move", -8.5);
            }
          }
          await until(() => guest.state.phase === "completed");
          return { winner: host.state.scoreWinner, guestWinner: guest.state.scoreWinner, games, returns, errors };
        }
        if (scenario === "três sets") {
          const sequences = [0, 0];
          const sets: string[] = [];
          for (const index of [0, 1, 0]) {
            const server = index === 0 ? host : guest;
            const serving = index === 0 ? "player1" : "player2";
            for (let point = 0; point < 4; point++) {
              await until(() => host.state.scorePhase === "playing" && guest.state.scorePhase === "playing", 15000);
              if (host.state.servingPlayer !== serving || guest.state.servingPlayer !== serving) {
                throw new Error("Sacador divergente");
              }
              for (const client of [host, guest]) {
                const sign = index === 0 ? 1 : -1;
                const p1 = client.state.players.get(host.sessionId);
                const p2 = client.state.players.get(guest.sessionId);
                if (client.state.endsSwapped !== (index === 1) || !p1 || !p2 ||
                    p1.z * sign <= 0 || p2.z * sign >= 0) throw new Error("Lados incorretos");
              }
              const send = (action: string) => server.send("input", {
                seq: ++sequences[index]!, tick: server.state.serverTick, action,
                ...(action === "chargeStart" ? { shotType: "regular" } : {}),
              });
              server.send("input", {
                seq: ++sequences[index]!, tick: server.state.serverTick, action: "move",
                direction: { x: 0, z: 0 }, sprint: false,
                aim: { x: server.state.serveSide === "deuce" ? -1.4 : 1.4, z: -5 },
              });
              for (const charge of [450, 350]) {
                send("chargeStart");
                await wait(charge);
                send("chargeRelease");
                await until(() => host.state.ballActive);
                if (host.state.ballVz >= 0) throw new Error("Saque no sentido incorreto");
                await until(() => !host.state.ballActive);
                if (host.state.scorePhase !== "playing") break;
                if (host.state.ballEvent !== "serve_fault") throw new Error("Fim do ponto ausente");
              }
              if (host.state.scorePhase === "playing") throw new Error("Ponto sem resultado após dois saques");
            }
            await until(() => guest.state.setsP1 === host.state.setsP1 && guest.state.setsP2 === host.state.setsP2);
            sets.push(host.state.setsP1 + "-" + host.state.setsP2);
          }
          return { winner: host.state.scoreWinner, guestWinner: guest.state.scoreWinner, sets, errors };
        }
        // Close only the transport. The SDK must resume without another join.
        let resumed = false;
        guest.reconnection.minUptime = 0;
        guest.onReconnect(() => { resumed = true; });
        (guest as ColyseusRoom & { connection: { close(code: number): void } }).connection.close(4010);
        await until(() => resumed && host.state.phase === "in_progress" && guest.state.phase === "in_progress");
        let seq = 0;
        const scores: string[] = [];
        let landing: string | undefined;
        let stableFrames = 0, crossedInAir = false, groundedFinish = false;
        host.onStateChange(state => {
          if (state.ballActive && state.ballEvent === "flying") {
            const next = [state.ballLandingX, state.ballLandingZ].join(",");
            if (landing && landing !== next) errors.push("Marcador de queda mudou durante o saque");
            if (landing && Math.abs(state.ballLandingZ) > 0) stableFrames++;
            landing = next;
          } else {
            landing = undefined;
            if (state.ballLandingX || state.ballLandingZ) errors.push("Marcador após o quique");
          }
          if (state.ballEvent === "bounce" && state.ballY > 0.15 &&
            (Math.abs(state.ballZ) > 11.92 || Math.abs(state.ballX) > 5.54)) crossedInAir = true;
          if (state.ballEvent === "double_bounce") {
            if (state.ballY > 0.04 || state.ballY < 0) errors.push("Dois quiques no ar");
            groundedFinish = true;
          }
        });
        for (let attempt = 0; attempt < 8 && host.state.phase !== "completed"; attempt++) {
          await until(() => host.state.scorePhase === "playing");
          host.send("input", { seq: ++seq, tick: host.state.serverTick, action: "chargeStart", shotType: "regular" });
          await wait(650);
          host.send("input", { seq: ++seq, tick: host.state.serverTick, action: "chargeRelease" });
          await until(() => host.state.ballActive);
          if (attempt === 1) {
            const token = guest.reconnectionToken;
            guest.reconnection.enabled = false;
            await guest.leave(false);
            await until(() => host.state.phase === "reconnecting");
            guest = await new Client(url).reconnect(token);
            guest.onMessage("privateState", () => {});
            guest.onMessage("roomError", event => errors.push(event));
            await until(() => guest.state.phase === "in_progress" && host.state.phase === "in_progress");
            await until(() => guest.state.players.get(guest.sessionId)!.pingMs > 0 &&
              host.state.players.get(guest.sessionId)!.pingMs > 0);
            if (guest.state.scoreP1 !== "15" || host.state.scoreP1 !== "15" ||
                guest.state.ballActive || host.state.ballActive) throw new Error("Ponto não restaurado");
            continue;
          }
          await until(() => !host.state.ballActive);
          scores.push(host.state.scoreP1);
        }
        await until(() => guest.state.phase === "completed");
        if (!groundedFinish || !crossedInAir || stableFrames < 3) throw new Error(JSON.stringify({
          groundedFinish, crossedInAir, stableFrames, errors,
        }));
        return { winner: host.state.scoreWinner, guestWinner: guest.state.scoreWinner, scores, errors };
      } finally {
        if (scenario !== "expiração") await guest.leave();
        await host.leave();
      }
    }, { url: endpoint!, scenario });
    console.log(result);
    expect(result.errors).toEqual([]);
    if (scenario === "restauração") {
      expect(result.staminaAfterPower).toBeLessThanOrEqual(result.staminaBeforePower - 75);
      expect(Math.abs(result.staminaAfterReconnect[0] - result.staminaBeforeReconnect[0])).toBeLessThan(2);
      expect(result.staminaAfterReconnect[1]).toBe(result.staminaBeforeReconnect[1]);
      expect(result.cooldownBefore[0]).toBeGreaterThan(0);
      expect(result.cooldownAfter[0]).toBeGreaterThan(0);
      expect(Math.abs(result.cooldownAfter[0] - result.cooldownBefore[0])).toBeLessThan(1_000);
      expect(result.cooldownAfter[1]).toBe(result.cooldownBefore[1]);
      return;
    }
    if (scenario === "rally") {
      expect(result.rally).toBe(true);
      return;
    }
    expect(result.winner).toBe("player1");
    if (scenario === "expiração") {
      expect(result.elapsed).toBeGreaterThanOrEqual(29500);
      expect(result.frozen).toBe(true);
    } else {
      expect(result.guestWinner).toBe(result.winner);
      if (scenario.endsWith("games")) {
        expect(result.games).toBeGreaterThanOrEqual(Number.parseInt(scenario));
        expect(result.returns).toBeGreaterThan(0);
      } else if (scenario === "três sets") expect(result.sets).toEqual(["1-0", "1-1", "2-1"]);
      else expect(result.scores).toEqual(expect.arrayContaining(["15", "30", "40"]));
    }
  });
}
