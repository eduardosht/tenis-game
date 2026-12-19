import { expect, test, type Page } from "@playwright/test";
import type { TrainingTestSnapshot } from "../src/game/training-test-api";

async function readTrainingPosition(page: Page) {
  return page.evaluate(() => window.__TENNIS_TRAINING_TEST__?.snapshot().player ?? null) as Promise<TrainingTestSnapshot["player"]>;
}

test("menu principal apresenta as opcoes do jogo sobre a arena", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Menu principal" })).toBeVisible();
  await expect(page.getByRole("button", { name: /JOGAR ONLINE/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Treino/i })).toBeVisible();
  await expect(page.locator(".home-arena")).toBeVisible();
  expect(await page.evaluate(() => Boolean(window.Colyseus))).toBe(false);
});

test("criação de partida mostra o fundo contextual e as configurações", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /JOGAR ONLINE/i }).click();
  await expect(page.getByRole("heading", { name: "Chame alguém para a quadra." })).toBeVisible();
  await expect(page.locator(".lobby-background")).toHaveAttribute("src", /room-create-background\.jpg/);
  await expect(page.getByLabel("Seu nick")).toBeVisible();
  await expect(page.getByLabel("Formato da partida")).toBeVisible();
  await expect(page.getByRole("button", { name: "Criar sala e gerar convite" })).toBeVisible();
});

test("link compartilhado abre direto a tela exclusiva de convidado", async ({ page }) => {
  await page.goto("/?roomId=invite-for-test");
  await expect(page.getByRole("heading", { name: "Entre no duelo." })).toBeVisible();
  await expect(page.getByLabel("Seu nick")).toBeVisible();
  await expect(page.getByLabel("Formato da partida")).toHaveCount(0);
  await expect(page.getByLabel("Games por set")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Criar sala e gerar convite" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Entrar na sala" })).toBeVisible();
  await expect(page.locator(".lobby-background")).toHaveAttribute("src", /room-join-background\.jpg/);
});

test("convite indisponível mostra carregamento e permite tentar novamente", async ({ page }) => {
  await page.route("**/vendor/colyseus-sdk-0.18.10.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto("/?roomId=room-that-does-not-exist");
  await page.getByLabel("Seu nick").fill("Bia");
  const joinButton = page.getByRole("button", { name: "Entrar na sala" });
  await joinButton.click();
  await expect(page.getByRole("button", { name: "Entrando na partida." })).toBeDisabled();
  await expect(page.getByRole("alert")).toHaveText(/Sala não encontrada ou encerrada/);
  await expect(page.getByRole("button", { name: "Entrar na sala" })).toBeEnabled();
  await expect(page.getByLabel("Seu nick")).toHaveValue("Bia");
});

test("link de convite apresenta somente nick e deixa o convidado pronto", async ({ browser, baseURL }) => {
  const hostPage = await browser.newPage();
  const guestPage = await browser.newPage();
  try {
    await hostPage.goto(baseURL ?? "/");
    await hostPage.getByRole("button", { name: /JOGAR ONLINE/i }).click();
    await hostPage.getByLabel("Seu nick").fill("Ana");
    await hostPage.getByRole("button", { name: "Criar sala e gerar convite" }).click();

    const inviteUrl = await hostPage.getByLabel("Link do convite").inputValue();
    await guestPage.goto(inviteUrl);
    await expect(guestPage.getByRole("heading", { name: "Entre no duelo." })).toBeVisible();
    await expect(guestPage.getByLabel("Seu nick")).toBeVisible();
    await expect(guestPage.getByLabel("Formato da partida")).toHaveCount(0);
    await expect(guestPage.getByLabel("Games por set")).toHaveCount(0);
    await expect(guestPage.getByRole("button", { name: "Criar sala e gerar convite" })).toHaveCount(0);
    await guestPage.getByLabel("Seu nick").fill("Bia");
    await guestPage.getByRole("button", { name: "Entrar na sala" }).click();

    await expect(hostPage.getByText("Bia", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(hostPage.locator(".lobby-player").nth(1)).toHaveClass(/is-ready/);
    const lobbyPositions = await hostPage.getByTestId("online-player-positions").textContent();
    expect(Number(lobbyPositions?.match(/player1:[^,]+,([^|]+)/)?.[1])).toBeGreaterThan(0);
    expect(Number(lobbyPositions?.match(/player2:[^,]+,([^|]+)/)?.[1])).toBeLessThan(0);
    await expect(guestPage.getByText("Pronto", { exact: true })).toBeVisible();
    await expect(guestPage.getByRole("button", { name: "Estou pronto" })).toHaveCount(0);
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});

test("dois jogadores entram em lados opostos, movimentam e encerram sem falso erro", async ({ browser, baseURL }) => {
  const hostPage = await browser.newPage();
  const guestPage = await browser.newPage();
  const guestErrors: string[] = [];
  guestPage.on("pageerror", (error) => guestErrors.push(error.message));
  try {
    await hostPage.goto(baseURL ?? "/");
    await hostPage.getByRole("button", { name: /JOGAR ONLINE/i }).click();
    await hostPage.getByLabel("Seu nick").fill("Ana");
    await hostPage.getByRole("button", { name: "Criar sala e gerar convite" }).click();
    const inviteUrl = await hostPage.getByLabel("Link do convite").inputValue();

    await guestPage.goto(inviteUrl);
    await guestPage.getByLabel("Seu nick").fill("Bia");
    await guestPage.getByRole("button", { name: "Entrar na sala" }).click();
    await expect(hostPage.getByText("Bia", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(hostPage.locator(".lobby-player").nth(1)).toHaveClass(/is-ready/);
    const readPositions = async (page: typeof hostPage) => page.getByTestId("online-player-positions").textContent();
    const lobbyStart = await readPositions(hostPage);
    const lobbyZ1 = Number(lobbyStart?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    const lobbyZ2 = Number(lobbyStart?.match(/player2:[^,]+,([^|]+)/)?.[1]);
    expect(lobbyZ1).toBeGreaterThan(0);
    expect(lobbyZ2).toBeLessThan(0);
    await hostPage.getByRole("button", { name: /Tecla 3 .*Recovery/ }).click();
    await hostPage.locator(".power-options").getByRole("button", { name: /Time Slow/ }).click();
    await expect(hostPage.getByRole("button", { name: /Tecla 3 .*Time Slow/ })).toBeVisible();
    await guestPage.getByRole("button", { name: "Estou pronto" }).click();
    await hostPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(hostPage.getByText("Os dois jogadores estão prontos.")).toBeVisible({ timeout: 5_000 });
    await hostPage.getByRole("button", { name: "Iniciar partida" }).click();

    await expect(hostPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 15_000 });
    await expect(guestPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 15_000 });
    await expect(hostPage.locator(".power-slot").nth(2)).toHaveAttribute("aria-label", /Time Slow/);
    await expect(guestPage.locator(".power-slot").first()).toHaveAttribute("aria-label", /Time Slow/);
    await expect(hostPage.getByRole("button", { name: "Ajuda: como jogar" })).toBeVisible();
    await expect(hostPage.locator(".power-hud").getByRole("progressbar", { name: "Stamina" })).toBeVisible();
    await expect(hostPage.locator(".power-hud")).not.toContainText("Energia");
    await hostPage.getByRole("button", { name: "Ajuda: como jogar" }).click();
    const controlsDialog = hostPage.getByRole("dialog", { name: "Controles" });
    await expect(controlsDialog).toBeVisible();
    await expect(controlsDialog.getByText("Poderes", { exact: true })).toBeVisible();
    await expect(controlsDialog.getByText("Saltar", { exact: true })).toHaveCount(0);
    await expect(controlsDialog.getByText("Mergulhar", { exact: true })).toHaveCount(0);
    await controlsDialog.getByRole("button", { name: "Fechar controles" }).click();
    await expect(controlsDialog).toBeHidden();
    const hostStart = await readPositions(hostPage);
    const guestStart = await readPositions(guestPage);
    expect(hostStart).toBe(guestStart);
    expect(hostStart).toMatch(/player1:[^|]+\|player2:[^|]+/);
    const z1 = Number(hostStart?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    const z2 = Number(hostStart?.match(/player2:[^,]+,([^|]+)/)?.[1]);
    expect(z1).toBeGreaterThan(0);
    expect(z2).toBeLessThan(0);

    const hostScore = hostPage.getByLabel("Placar da partida");
    const guestScore = guestPage.getByLabel("Placar da partida");
    await expect(hostScore).toBeVisible();
    await expect(guestScore).toBeVisible();
    const readScore = async (page: typeof hostPage) => ({
      self: await page.getByTestId("online-score-self").innerText(),
      opponent: await page.getByTestId("online-score-opponent").innerText(),
    });
    await expect.poll(async () => {
      const [host, guest] = await Promise.all([readScore(hostPage), readScore(guestPage)]);
      return host.self === guest.opponent && host.opponent === guest.self;
    }).toBe(true);
    await expect(hostPage.getByLabel("Seu saque")).toBeVisible();
    await expect(guestPage.getByLabel("Saque do adversário")).toBeVisible();

    await hostPage.keyboard.down("w");
    await expect.poll(async () => {
      const snapshot = await readPositions(hostPage);
      return Number(snapshot?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    }, { timeout: 15_000 }).toBeLessThan(z1);
    await hostPage.keyboard.up("w");
    await hostPage.evaluate(() => window.dispatchEvent(new Event("blur")));
    await hostPage.waitForTimeout(150);
    const stoppedAt = Number((await readPositions(hostPage))?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    await hostPage.waitForTimeout(250);
    const stoppedAfter = Number((await readPositions(hostPage))?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    expect(Math.abs(stoppedAfter - stoppedAt)).toBeLessThan(0.05);

    await guestPage.keyboard.down("w");
    await expect.poll(async () => {
      const snapshot = await readPositions(guestPage);
      return Number(snapshot?.match(/player2:[^,]+,([^|]+)/)?.[1]);
    }, { timeout: 15_000 }).toBeGreaterThan(z2);
    // Focus may be lost before the physical key is released.
    await guestPage.evaluate(() => window.dispatchEvent(new Event("blur")));
    const guestZ = async () => Number((await readPositions(guestPage))?.split("player2:")[1]?.split(",")[1]);
    await guestPage.waitForTimeout(150);
    const guestStopped = await guestZ();
    await guestPage.waitForTimeout(250);
    expect(Math.abs(await guestZ() - guestStopped)).toBeLessThan(0.05);
    await guestPage.keyboard.up("w");
    await expect.poll(async () => {
      const [hostState, guestState] = await Promise.all([readPositions(hostPage), readPositions(guestPage)]);
      if (!hostState || !guestState) return false;
      const hostPlayers = hostState.split("|").map((entry) => entry.split(":")[1]?.split(",").map(Number));
      const guestPlayers = guestState.split("|").map((entry) => entry.split(":")[1]?.split(",").map(Number));
      return hostPlayers.every((hostPosition, index) => {
        const guestPosition = guestPlayers[index];
        return hostPosition?.length === 2 && guestPosition?.length === 2 &&
          Math.abs(hostPosition[0] - guestPosition[0]) < 0.25 &&
          Math.abs(hostPosition[1] - guestPosition[1]) < 0.25;
      });
    }, { timeout: 15_000 }).toBe(true);

    await guestPage.keyboard.press("1");
    await expect(hostPage.locator(".online-match-screen")).toHaveClass(/is-time-slow/, { timeout: 15_000 });
    await expect(guestPage.locator(".online-match-screen")).toHaveClass(/is-time-slow/, { timeout: 15_000 });
    await expect(guestPage.getByText("TIME SLOW · VOCÊ ATIVOU")).toBeVisible();
    await expect.poll(async () => Number(await guestPage.locator(".power-hud [role=progressbar]").getAttribute("aria-valuenow")), { timeout: 15_000 })
      .toBeLessThan(80);
    await expect(guestPage.getByLabel(/Time Slow .*\d+ s$/)).toBeVisible({ timeout: 5_000 });

    const scoreBeforeReload = await readScore(hostPage);
    await guestPage.reload();
    await expect(guestPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 12000 });
    await expect(guestPage.getByLabel("Saque do adversário")).toBeVisible();
    await expect(guestPage.locator(".power-slot").first()).toHaveAttribute("aria-label", /Time Slow/);
    await expect(hostPage.locator(".online-match-screen")).not.toHaveClass(/is-time-slow/);
    await expect.poll(() => readScore(hostPage)).toEqual(scoreBeforeReload);
    await expect.poll(async () => Number(await guestPage.locator(".power-hud [role=progressbar]").getAttribute("aria-valuenow"))).toBe(100);
    await guestPage.keyboard.down("w");
    await expect.poll(guestZ).toBeGreaterThan(z2);
    await guestPage.keyboard.up("w");
    await guestPage.getByRole("button", { name: "Sair da partida" }).click();
    await expect(guestPage.getByRole("alert")).toHaveCount(0);
    expect(guestErrors).toEqual([]);
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});

test("Navegador decodifica as amostras da quadra", async ({ page }) => {
  await page.goto("/");
  const durations = await page.evaluate(async () => {
    const decoder = new OfflineAudioContext(1, 1, 44100);
    return Promise.all(["footstep00", "footstep01", "chop", "dropLeather", "applause"].map(async name => {
      const response = await fetch("/audio/" + name + ".ogg");
      if (!response.ok) throw new Error(name);
      return (await decoder.decodeAudioData(await response.arrayBuffer())).duration;
    }));
  });
  for (const duration of durations) expect(duration).toBeGreaterThan(0);
});

test("silenciar preserva volumes independentes após recarregar", async ({ page }) => {
  await page.goto("/");
  const options = page.getByRole("button", { name: "Opções do jogo" });
  const effects = page.getByLabel("Volume dos efeitos sonoros");
  const crowd = page.getByLabel("Volume da torcida");
  const mute = page.getByLabel("Silenciar tudo");
  await options.click();
  await effects.press("Home");
  await crowd.press("End");
  const ambience = page.getByLabel("Volume do ambiente");
  await ambience.press("Home");
  await ambience.press("ArrowRight");
  await mute.check();
  await page.reload();
  await options.click();
  await expect(mute).toBeChecked();
  await mute.uncheck();
  await expect(effects).toHaveValue("0");
  await expect(crowd).toHaveValue("100");
  await expect(ambience).toHaveValue("1");
});

test("ambiente da arena inicia após interação e termina na saída do treino", async ({ page }) => {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        const root = document.documentElement;
        root.dataset.arenaLoops = String(Number(root.dataset.arenaLoops ?? 0) + 1);
        this.addEventListener("ended", () => {
          root.dataset.arenaLoops = String(Number(root.dataset.arenaLoops) - 1);
        }, { once: true });
      }
      return start.apply(this, args);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect(page.getByText("Simulação ativa", { exact: true })).toBeVisible({ timeout: 12000 });
  const root = page.locator("html");
  await expect(root).not.toHaveAttribute("data-arena-loops", "1");
  await page.keyboard.press("w");
  await expect(root).toHaveAttribute("data-arena-loops", "1");
  await page.keyboard.press("d");
  await page.getByRole("button", { name: /Menu/i }).click();
  await expect(root).toHaveAttribute("data-arena-loops", "0");
});

test("passos do treino são reproduzidos durante o deslocamento após interação", async ({ page }) => {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (!this.loop && this.buffer) {
        const root = document.documentElement;
        root.dataset.audioSamples = String(Number(root.dataset.audioSamples ?? 0) + 1);
      }
      return start.apply(this, args);
    };
  });
  await page.goto("/?e2e=1");
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect(page.getByText("Simulação ativa", { exact: true })).toBeVisible({ timeout: 12_000 });
  await page.getByText("Saque", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Saque" })).toBeChecked();

  await page.locator(".training-title").click();
  const startX = (await readTrainingPosition(page))?.x ?? 0;
  await page.keyboard.down("Shift");
  await page.keyboard.down("d");
  const samples = async () => Number(await page.locator("html").getAttribute("data-audio-samples"));
  await expect.poll(async () => (await readTrainingPosition(page))?.x ?? startX, { timeout: 15_000 }).toBeGreaterThan(startX + 1.2);
  await page.keyboard.up("d");
  await page.keyboard.down("a");
  await expect.poll(async () => (await readTrainingPosition(page))?.x ?? startX, { timeout: 15_000 }).toBeLessThan(startX + 0.2);
  await expect.poll(samples, { timeout: 15_000, intervals: [100, 250, 500] }).toBeGreaterThan(0);
  await page.keyboard.up("a");
  await page.keyboard.up("Shift");
  await page.getByRole("button", { name: /Menu/i }).click();
});

test("ambiente multiplayer inicia após interação e termina ao sair da partida", async ({ browser, baseURL }) => {
  const hostPage = await browser.newPage();
  const guestPage = await browser.newPage();
  await hostPage.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        const root = document.documentElement;
        root.dataset.arenaLoops = String(Number(root.dataset.arenaLoops ?? 0) + 1);
        this.addEventListener("ended", () => {
          root.dataset.arenaLoops = String(Number(root.dataset.arenaLoops) - 1);
        }, { once: true });
      }
      return start.apply(this, args);
    };
  });
  try {
    await hostPage.goto(baseURL ?? "/");
    await expect(hostPage.locator("html")).not.toHaveAttribute("data-arena-loops", "1");
    await hostPage.getByRole("button", { name: /JOGAR ONLINE/i }).click();
    await hostPage.getByLabel("Seu nick").fill("Ana");
    await hostPage.getByRole("button", { name: "Criar sala e gerar convite" }).click();
    const inviteUrl = await hostPage.getByLabel("Link do convite").inputValue();

    await guestPage.goto(inviteUrl);
    await guestPage.getByLabel("Seu nick").fill("Bia");
    await guestPage.getByRole("button", { name: "Entrar na sala" }).click();
    await expect(hostPage.getByText("Bia", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(guestPage.getByText("Pronto", { exact: true })).toBeVisible();
    await hostPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(hostPage.getByText("Os dois jogadores estão prontos.")).toBeVisible({ timeout: 5_000 });
    await hostPage.getByRole("button", { name: "Iniciar partida" }).click();
    await expect(hostPage.locator(".online-match-screen")).toBeVisible({ timeout: 15_000 });

    const root = hostPage.locator("html");
    await expect(root).not.toHaveAttribute("data-arena-loops", "1");
    await hostPage.keyboard.press("w");
    await expect(root).toHaveAttribute("data-arena-loops", "1", { timeout: 10_000 });
    await hostPage.getByRole("button", { name: "Sair da partida" }).click();
    await expect(root).toHaveAttribute("data-arena-loops", "0");
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});
