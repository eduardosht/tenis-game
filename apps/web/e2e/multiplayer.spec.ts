import { openMenu } from "./open-menu";
import { musicState, sampleAttribute, watchArenaAudio, watchMenuMusic } from "./arena-audio";
import { expect, test, type Page } from "@playwright/test";
import type { MotionSample } from "../src/multiplayer/online-motion-test";
import type { TrainingTestSnapshot } from "../src/game/training-test-api";

async function readTrainingPosition(page: Page) {
  return page.evaluate(() => window.__TENNIS_TRAINING_TEST__?.snapshot().player ?? null) as Promise<TrainingTestSnapshot["player"]>;
}

test("menu principal apresenta as opcoes do jogo sobre a arena", async ({ page }) => {
  await openMenu(page);
  await expect(page.getByRole("navigation", { name: "Menu principal" })).toBeVisible();
  await expect(page.getByRole("button", { name: /JOGAR ONLINE/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Treino/i })).toBeVisible();
  await expect(page.locator(".home-arena")).toBeVisible();
  expect(await page.evaluate(() => Boolean(window.Colyseus))).toBe(false);
});

test("criação de partida mostra o fundo contextual e as configurações", async ({ page }) => {
  await openMenu(page);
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

test("validação do lobby abre um único aviso e devolve o foco ao campo pendente", async ({ page }) => {
  await openMenu(page);
  await page.getByRole("button", { name: /JOGAR ONLINE/i }).click();
  const name = page.getByRole("textbox", { name: "Seu nick", exact: true });
  await name.fill("  ");
  await page.getByRole("button", { name: "Criar sala e gerar convite" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toHaveAccessibleName(/falta seu nick/i);
  await expect(dialog).toHaveAccessibleDescription("Digite seu nome para entrar na quadra.");
  await expect(dialog.getByRole("button")).toHaveCount(1);
  await expect(dialog.getByRole("button", { name: "OK" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(name).toBeFocused();
  await page.setViewportSize({ width: 360, height: 640 });
  await name.fill("Ana");
  await page.getByRole("button", { name: "Entrar com convite" }).click();
  await page.getByRole("button", { name: "Entrar na sala" }).click();
  await expect(dialog).toHaveAccessibleName(/falta o convite/i);
  await expect(dialog).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole("button", { name: "OK" })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Convite ou código da sala")).toBeFocused();
  await expect(name).toHaveValue("Ana");
});

test("cliques e retornos têm sons distintos e respeitam efeitos e silêncio", async ({ page }) => {
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const oscillator = create.call(this);
      oscillator.onended = () => {
        const root = document.documentElement;
        root.dataset.tones = (root.dataset.tones ?? "") + Math.round(oscillator.frequency.value) + " ";
      };
      return oscillator;
    };
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const root = page.locator("html");
  await page.locator(".primary-cta svg path").first().click();
  await expect(root).toHaveAttribute("data-tones", "740 ");
  await page.getByRole("button", { name: "Voltar" }).press("Enter");
  await expect(root).toHaveAttribute("data-tones", "740 330 ");
  const options = page.getByRole("button", { name: "Opções do jogo" });
  const close = page.getByRole("button", { name: "Fechar opções" });
  await options.click();
  await expect(root).toHaveAttribute("data-tones", "740 330 740 ");
  await page.getByLabel("Silenciar tudo").check();
  await close.click();
  await options.click();
  await page.getByLabel("Volume dos efeitos sonoros").press("Home");
  await page.getByLabel("Silenciar tudo").uncheck();
  await close.click();
  await options.click();
  await page.getByLabel("Volume dos efeitos sonoros").press("End");
  await close.click();
  await expect(root).toHaveAttribute("data-tones", "740 330 740 740 ");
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
  const error = page.getByRole("alertdialog", { name: /sala indisponível/i });
  await expect(error).toHaveAccessibleDescription(/Sala não encontrada ou encerrada/);
  await error.getByRole("button", { name: "OK" }).click();
  await expect(page.getByRole("button", { name: "Entrar na sala" })).toBeEnabled();
  await expect(page.getByLabel("Seu nick")).toHaveValue("Bia");
});

test("link de convite apresenta somente nick e permite ao convidado confirmar prontidão", async ({ browser, baseURL }) => {
  const hostPage = await browser.newPage();
  const guestPage = await browser.newPage();
  try {
    await openMenu(hostPage, baseURL);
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
    await expect(hostPage.locator(".lobby-player").nth(1)).not.toHaveClass(/is-ready/);
    const lobbyPositions = await hostPage.getByTestId("online-player-positions").textContent();
    expect(Number(lobbyPositions?.match(/player1:[^,]+,([^|]+)/)?.[1])).toBeGreaterThan(0);
    expect(Number(lobbyPositions?.match(/player2:[^,]+,([^|]+)/)?.[1])).toBeLessThan(0);
    const guestActions = guestPage.locator(".lobby-room-actions");
    await expect(guestActions.getByRole("button")).toHaveCount(1);
    await expect(guestActions.getByRole("button", { name: "Estou pronto" })).toBeVisible();
    await expect(guestActions.getByRole("button", { name: "Cancelar prontidão" })).toHaveCount(0);
    await expect(guestActions.getByRole("button", { name: "Iniciar partida" })).toHaveCount(0);
    await expect(guestPage.getByText("A partida começa quando os dois confirmarem.")).toHaveCount(0);
    await guestActions.getByRole("button", { name: "Estou pronto" }).click();
    await expect(guestActions.getByRole("button")).toHaveCount(0);
    await expect(guestPage.getByText("Pronto. Aguardando o anfitrião iniciar.")).toBeVisible();
    await guestPage.emulateMedia({ reducedMotion: "reduce" });
    await guestPage.getByRole("button", { name: /Tecla 1 .*Time Slow/ }).click();
    const preview = guestPage.getByRole("dialog");
    await expect(preview.locator("video")).toHaveJSProperty("paused", true);
    const shortcuts = preview.getByRole("group", { name: "Atalhos dos poderes" });
    await expect(shortcuts.getByRole("button", { name: /Tecla 5 · Poison Shot/ })).toBeVisible();
    await shortcuts.getByRole("button", { name: /Tecla 5 · Poison Shot/ }).click();
    await expect(preview.getByRole("heading", { name: "Poison Shot" })).toBeVisible();
    await preview.getByRole("button", { name: "Fechar demonstração" }).click();
    await expect(guestPage.getByText("Pronto. Aguardando o anfitrião iniciar.")).toBeVisible();
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});

test("vídeo indisponível mostra um aviso e permite abrir outro poder", async ({ page }) => {
  await page.route("**/powers/timeSlow.webm", route => route.fulfill({ status: 404 }));
  await openMenu(page);
  await page.getByRole("button", { name: /JOGAR ONLINE/i }).click();
  await page.getByLabel("Seu nick").fill("Ana");
  await page.getByRole("button", { name: "Criar sala e gerar convite" }).click();
  await page.getByRole("button", { name: "Tecla 1 · Time Slow" }).click();
  const error = page.getByRole("alertdialog", { name: /vídeo indisponível/i });
  await expect(error).toHaveAccessibleDescription(/Time Slow/);
  await error.getByRole("button", { name: "OK" }).click();
  await page.getByRole("button", { name: "Tecla 2 · Curve Shot" }).click();
  await expect(page.getByRole("dialog", { name: "Curve Shot" })).toBeVisible();
});

test("modal de habilidades troca demonstração e atalhos sem fechar", async ({ page }) => {
  await openMenu(page);
  await page.getByRole("button", { name: /JOGAR ONLINE/i }).click();
  await page.getByLabel("Seu nick").fill("Ana");
  await page.getByRole("button", { name: "Criar sala e gerar convite" }).click();
  const section = page.getByRole("region", { name: "Seleção de habilidades" });
  await expect(section).toBeVisible();
  const description = await section.locator("p").boundingBox();
  const row = section.getByRole("group", { name: "Poderes equipados" });
  expect((await row.boundingBox())!.y).toBeGreaterThanOrEqual(description!.y + description!.height);
  const demos = [
    ["Time Slow", "timeSlow", "80% mais lentos"],
    ["Curve Shot", "curveShot", "curva em S"],
    ["Recovery", "recovery", "5 pontos percentuais"],
    ["Flash Dash", "flashDash", "teletransporta"],
    ["Poison Shot", "poisonShot", "bola verde"],
  ] as const;
  const trigger = row.getByRole("button", { name: "Tecla 1 · Time Slow" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const shortcuts = dialog.getByRole("group", { name: "Atalhos dos poderes" });
  for (const [index, [name, id, effect]] of demos.entries()) {
    const shortcut = shortcuts.getByRole("button", { name: new RegExp(`Tecla ${index + 1} · ${name}`) });
    if (index > 0) await shortcut.click();
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
    await expect(dialog.locator("p").first()).toContainText(effect);
    const video = dialog.locator("video");
    await expect(video).toHaveAttribute("src", `/powers/${id}.webm`);
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) =>
      v.muted && v.loop && v.videoWidth > 0 && v.currentTime > 0 && v.duration < 5
    )).toBe(true);
    await expect(dialog).toBeVisible();
  }
  await shortcuts.getByRole("button", { name: /Tecla 1 · Time Slow/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("heading", { name: "Time Slow" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(row.getByRole("button", { name: "Tecla 1 · Curve Shot" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Tecla 2 · Time Slow" })).toBeVisible();
});

async function sampleStride(page: Page, local: boolean) {
  return page.evaluate((isLocal) => new Promise<MotionSample[]>((resolve, reject) => {
    const samples: MotionSample[] = [];
    const timer = setTimeout(() => {
      delete window.__BEAN_MOTION_TEST__;
      reject(new Error("Incomplete rendered stride on " + (isLocal ? "local" : "remote") + " player"));
    }, 8_000);
    window.__BEAN_MOTION_TEST__ = sample => {
      if (sample.local !== isLocal) return;
      samples.push(sample);
      if (sample.phase - samples[0]!.phase < 2 * Math.PI) return;
      delete window.__BEAN_MOTION_TEST__;
      clearTimeout(timer);
      resolve(samples);
    };
  }), local);
}

async function walkOneStride(player: Page, opponent: Page) {
  const [local, remote] = await Promise.all([
    sampleStride(player, true),
    sampleStride(opponent, false),
    player.keyboard.down("w"),
  ]);
  for (const samples of [local, remote]) {
    for (const sample of samples) {
      expect(sample.bends).toHaveLength(3);
      expect(sample.error).toBeLessThan(1e-5);
    }
    for (const index of [0, 1, 2]) {
      const bends = samples.map(sample => sample.bends[index]!);
      expect(Math.max(...bends) - Math.min(...bends)).toBeGreaterThan(0.001);
    }
  }
}

test("dois jogadores entram em lados opostos, movimentam e encerram sem falso erro", async ({ browser, baseURL }) => {
  const hostPage = await browser.newPage();
  const guestPage = await browser.newPage();
  const guestErrors: string[] = [];
  guestPage.on("pageerror", (error) => guestErrors.push(error.message));
  try {
    await openMenu(hostPage, baseURL);
    await hostPage.getByRole("button", { name: /JOGAR ONLINE/i }).click();
    await hostPage.getByLabel("Seu nick").fill("Ana");
    await hostPage.getByRole("button", { name: "Criar sala e gerar convite" }).click();
    const inviteUrl = await hostPage.getByLabel("Link do convite").inputValue();

    await guestPage.goto(inviteUrl);
    await guestPage.getByLabel("Seu nick").fill("Bia");
    await guestPage.getByRole("button", { name: "Entrar na sala" }).click();
    await expect(hostPage.getByText("Bia", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(hostPage.locator(".lobby-player").nth(1)).not.toHaveClass(/is-ready/);
    await expect(guestPage.locator(".lobby-room-actions").getByRole("button")).toHaveCount(1);
    await expect(guestPage.locator(".lobby-room-actions").getByRole("button", { name: "Estou pronto" })).toBeVisible();
    await expect(hostPage.getByText("Partida com poderes")).toHaveCount(0);
    await expect(hostPage.getByRole("region", { name: "Seleção de habilidades" }).getByRole("button")).toHaveCount(5);
    await expect(guestPage.locator(".lobby-color-options")).toHaveCSS("flex-direction", "column");
    await expect.poll(async () => guestPage.locator(".lobby-color-picker").evaluate((element) => {
      const parent = element.parentElement;
      if (!parent) return 0;
      const style = getComputedStyle(parent);
      const contentWidth = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return element.getBoundingClientRect().width / contentWidth;
    })).toBeGreaterThan(0.99);
    await guestPage.getByRole("button", { name: "Cor do personagem: Azul" }).click();
    await expect(guestPage.getByTestId("lobby-color-preview")).toHaveAttribute("data-color", "blue");
    await expect(guestPage.getByRole("img", { name: "Prévia 3D do personagem azul" })).toBeVisible();
    await hostPage.getByRole("button", { name: "Cor do personagem: Vermelho" }).click();
    await expect(hostPage.getByTestId("lobby-color-preview")).toHaveAttribute("data-color", "red");
    await expect(hostPage.getByRole("img", { name: "Prévia 3D do personagem vermelho" })).toBeVisible();
    await expect(guestPage.getByTestId("lobby-color-preview")).toHaveAttribute("data-color", "blue");
    await expect(hostPage.getByTestId("online-player-colors")).toHaveText("player1:red|player2:blue");
    await expect(guestPage.getByTestId("online-player-colors")).toHaveText("player1:red|player2:blue");
    const readPositions = async (page: typeof hostPage) => page.getByTestId("online-player-positions").textContent();
    const lobbyStart = await readPositions(hostPage);
    const lobbyZ1 = Number(lobbyStart?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    const lobbyZ2 = Number(lobbyStart?.match(/player2:[^,]+,([^|]+)/)?.[1]);
    expect(lobbyZ1).toBeGreaterThan(0);
    expect(lobbyZ2).toBeLessThan(0);
    await hostPage.getByRole("button", { name: /Tecla 3 .*Recovery/ }).click();
    const shortcuts = hostPage.getByRole("dialog").getByRole("group", { name: "Atalhos dos poderes" });
    await shortcuts.getByRole("button", { name: /Tecla 1 · Time Slow/ }).focus();
    await hostPage.keyboard.press("ArrowRight");
    await hostPage.keyboard.press("ArrowRight");
    await expect(hostPage.getByRole("region", { name: "Seleção de habilidades" })
      .getByRole("button", { name: "Tecla 3 · Time Slow", exact: true })).toBeVisible();
    await hostPage.keyboard.press("Escape");
    await expect(hostPage.getByRole("dialog")).toHaveCount(0);
    await guestPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(guestPage.locator(".lobby-room-actions").getByRole("button")).toHaveCount(0);
    await hostPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(hostPage.getByText("Os dois jogadores estão prontos.")).toBeVisible({ timeout: 5_000 });
    await hostPage.getByRole("button", { name: "Iniciar partida" }).click();

    await expect(hostPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 15_000 });
    await expect(guestPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 15_000 });
    await expect(hostPage.locator(".power-slot").nth(2)).toHaveAttribute("aria-label", /Time Slow/);
    await expect(guestPage.locator(".power-slot").first()).toHaveAttribute("aria-label", /Time Slow/);
    await expect(hostPage.locator(".power-slot")).toHaveCount(5);
    await expect(guestPage.locator(".power-slot").nth(4)).toHaveAttribute("aria-label", /Poison Shot/);
    await expect(hostPage.getByRole("button", { name: "Ajuda: como jogar" })).toBeVisible();
    await expect(hostPage.locator(".power-hud").getByRole("progressbar", { name: "Stamina" })).toBeVisible();
    await expect(hostPage.locator(".power-hud")).not.toContainText("Energia");
    await expect(hostPage.locator(".power-row")).toHaveCSS("column-gap", "14px");
    expect(await hostPage.locator(".power-hud").evaluate(hud =>
      [...hud.querySelectorAll(".power-face")].every(icon =>
        icon.getBoundingClientRect().left >= hud.getBoundingClientRect().left &&
        icon.getBoundingClientRect().right <= hud.getBoundingClientRect().right))).toBe(true);
    await hostPage.getByRole("button", { name: "Ajuda: como jogar" }).click();
    const controlsDialog = hostPage.getByRole("dialog", { name: "Controles" });
    await expect(controlsDialog).toBeVisible();
    await expect(controlsDialog.getByText("Poderes", { exact: true })).toBeVisible();
    await expect(controlsDialog.locator(".controls-help-row").filter({ hasText: "Poderes" }).locator("kbd")).toHaveText(["1", "2", "3", "4", "5"]);
    await expect(controlsDialog.getByText("Saltar", { exact: true })).toBeVisible();
    await expect(controlsDialog.getByText("Mergulhar", { exact: true })).toHaveCount(0);
    await controlsDialog.getByRole("button", { name: "Fechar controles" }).click();
    await expect(controlsDialog).toBeHidden();
    await hostPage.keyboard.press("5");
    await expect(hostPage.locator(".online-ability-notice")).toContainText("POISON SHOT");
    await expect(guestPage.locator(".online-ability-notice")).toContainText("POISON SHOT");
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
    for (const scoreboard of [hostScore, guestScore]) {
      await expect(scoreboard.locator(".match-ping")).toHaveText([/\d+ ms/, /\d+ ms/]);
    }
    // The live RTT changes independently of the score, especially on reconnect.
    const readScore = async (page: typeof hostPage) => {
      const row = async (side: "self" | "opponent") => {
        const fields = page.getByTestId(`online-score-${side}`).locator(".online-score-name, strong");
        await expect(fields).toHaveCount(3);
        return (await fields.allInnerTexts()).join("|");
      };
      return { self: await row("self"), opponent: await row("opponent") };
    };
    await expect.poll(async () => {
      const [host, guest] = await Promise.all([readScore(hostPage), readScore(guestPage)]);
      return host.self === guest.opponent && host.opponent === guest.self;
    }).toBe(true);
    await expect(hostPage.getByLabel("Seu saque")).toBeVisible();
    await expect(guestPage.getByLabel("Saque do adversário")).toBeVisible();
    await expect(hostPage.getByTestId("online-player-colors")).toHaveText("player1:red|player2:blue");
    await expect(guestPage.getByTestId("online-player-colors")).toHaveText("player1:red|player2:blue");

    await expect(hostPage.locator(".serve-notice")).toContainText("Seu saque");
    await expect(guestPage.locator(".serve-notice")).toContainText("Saque de");
    await hostPage.keyboard.down("w");
    await hostPage.keyboard.press("Space");
    await hostPage.waitForTimeout(300);
    expect(await readPositions(hostPage)).toBe(hostStart);
    expect(await readPositions(guestPage)).toBe(hostStart);
    await expect(hostPage.getByTestId("online-player-heights")).toContainText("player1:0.00");
    await hostPage.keyboard.up("w");

    await walkOneStride(guestPage, hostPage);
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

    const stamina = guestPage.getByRole("progressbar", { name: "Stamina" });
    const beforeJump = Number(await stamina.getAttribute("aria-valuenow"));
    // Observe both clients and the HUD together. Stamina recovers in just 800 ms.
    const seeReceiverJump = (page: Page) => page.waitForFunction(() => {
      const heights = document.querySelector('[data-testid="online-player-heights"]')?.textContent;
      return Number(heights?.match(/player2:([0-9.]+)/)?.[1]) > 0.2;
    }, undefined, { polling: 20, timeout: 10_000 });
    await Promise.all([
      seeReceiverJump(hostPage),
      seeReceiverJump(guestPage),
      guestPage.waitForFunction(previous => {
        const value = document.querySelector(".power-hud [role=progressbar]")?.getAttribute("aria-valuenow");
        return value != null && Number(value) < previous;
      }, beforeJump, { polling: 20, timeout: 10_000 }),
      guestPage.keyboard.press("Space"),
    ]);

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
    await walkOneStride(guestPage, hostPage);
    await expect.poll(guestZ).toBeGreaterThan(z2);
    await guestPage.keyboard.up("w");
    await guestPage.getByRole("button", { name: "Sair da partida" }).click();
    await expect(guestPage.getByRole("alertdialog")).toHaveCount(0);
    await expect(hostPage.getByRole("alertdialog", { name: "Partida interrompida" })).toBeVisible();
    await hostPage.getByRole("button", { name: "Voltar" }).click();
    await expect(hostPage.locator(".online-match-screen")).toHaveCount(0);
    expect(guestErrors).toEqual([]);
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});

test("Navegador decodifica as amostras da quadra", async ({ page }) => {
  await openMenu(page);
  const durations = await page.evaluate(async () => {
    const decoder = new OfflineAudioContext(1, 1, 44100);
    const files = [
      "footstep00", "footstep01", "chop", "dropLeather", "applause", "arena", "strings", "perfect",
      "miss", "whistle", "crowd-oh", "crowd-oh-long", "slow", "clock", "curve", "swerve", "recovery", "dash", "poison", "venom",
    ];
    return Promise.all(files.map(async name => {
      const response = await fetch("/audio/" + name + ".ogg");
      if (!response.ok) throw new Error(name);
      const audio = await decoder.decodeAudioData(await response.arrayBuffer());
      if (!audio.getChannelData(0).some(value => Math.abs(value) > 0.02)) throw new Error(name);
      return audio.duration;
    }));
  });
  for (const duration of durations) expect(duration).toBeGreaterThan(0);
});

test("a música espera a abertura, repete e respeita o volume e o silêncio", async ({ page }) => {
  await page.addInitScript(watchMenuMusic);
  await page.goto("/");
  await expect(page.locator(".game-intro")).toBeVisible();
  expect(await musicState(page)).toEqual([]);
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await page.getByRole("button", { name: "Opções do jogo" }).click();
  await expect.poll(() => musicState(page)).toEqual([{ playing: true, loop: true, volume: 24 }]);
  const volume = page.getByLabel("Volume da música");
  await volume.press("Home");
  await expect.poll(() => musicState(page)).toMatchObject([{ playing: false }]);
  await volume.press("PageUp");
  await expect.poll(() => musicState(page)).toEqual([{ playing: true, loop: true, volume: 10 }]);
  await page.getByLabel("Silenciar tudo").check();
  await expect.poll(() => musicState(page)).toMatchObject([{ playing: false }]);
  await page.reload();
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await page.getByRole("button", { name: "Opções do jogo" }).click();
  await expect(volume).toHaveValue("10");
  expect(await musicState(page)).toEqual([]);
  await page.getByLabel("Silenciar tudo").uncheck();
  await expect.poll(() => musicState(page)).toEqual([{ playing: true, loop: true, volume: 10 }]);
});

test("a música aguarda interação se o navegador bloquear autoplay e volta ao início no fim da faixa", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(watchMenuMusic, true);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-autoplay-blocked", "true");
  expect(await musicState(page)).toMatchObject([{ playing: false }]);
  await page.getByRole("button", { name: "Opções do jogo" }).click();
  await expect.poll(() => musicState(page)).toMatchObject([{ playing: true }]);
  await page.evaluate(() => {
    const track = [...window.menuTracks][0]!;
    track.currentTime = track.duration - 0.3;
  });
  await expect.poll(() => page.evaluate(() => {
    const track = [...window.menuTracks][0]!;
    return !track.paused && track.currentTime > 0.05 && track.currentTime < 3;
  })).toBe(true);
});

test("silenciar preserva volumes independentes após recarregar", async ({ page }) => {
  await openMenu(page);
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
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await options.click();
  await expect(mute).toBeChecked();
  await mute.uncheck();
  await expect(effects).toHaveValue("0");
  await expect(crowd).toHaveValue("100");
  await expect(ambience).toHaveValue("1");
});

test("ambiente da arena começa ao entrar no treino e sai junto com o relógio do Time Slow", async ({ page }) => {
  await page.addInitScript(watchArenaAudio);
  await page.addInitScript(watchMenuMusic);
  await openMenu(page);
  const root = page.locator("html");
  await expect(root).not.toHaveAttribute("data-arena-loops", "1");
  await expect.poll(() => musicState(page)).toMatchObject([{ playing: true }]);
  await page.getByRole("button", { name: /Treino/i }).click();
  await expect(page.getByText("Simulação ativa", { exact: true })).toBeVisible({ timeout: 12000 });
  await expect(root).toHaveAttribute("data-arena-loops", "1");
  await expect.poll(() => musicState(page)).toMatchObject([{ playing: false }]);
  await expect(page.locator(".countdown-overlay")).toHaveCount(0);
  const clock = await sampleAttribute(page, "clock");
  await page.keyboard.press("1");
  await expect(root).toHaveAttribute(clock, "1");
  await page.getByRole("button", { name: /Menu/i }).click();
  await expect(root).toHaveAttribute("data-arena-loops", "0");
  await expect(root).toHaveAttribute(clock, "0", { timeout: 1500 });
  await expect.poll(() => musicState(page)).toMatchObject([{ playing: true }]);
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
  await openMenu(page, "/?e2e=1");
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
  await Promise.all([hostPage.addInitScript(watchArenaAudio), guestPage.addInitScript(watchArenaAudio)]);
  await Promise.all([hostPage.addInitScript(watchMenuMusic), guestPage.addInitScript(watchMenuMusic)]);
  try {
    await openMenu(hostPage, baseURL);
    await expect(hostPage.locator("html")).not.toHaveAttribute("data-arena-loops", "1");
    await hostPage.getByRole("button", { name: /JOGAR ONLINE/i }).click();
    await hostPage.getByLabel("Seu nick").fill("Ana");
    await hostPage.getByRole("button", { name: "Criar sala e gerar convite" }).click();
    const inviteUrl = await hostPage.getByLabel("Link do convite").inputValue();

    await guestPage.goto(inviteUrl);
    await guestPage.getByLabel("Seu nick").fill("Bia");
    await guestPage.getByRole("button", { name: "Entrar na sala" }).click();
    await expect(hostPage.getByText("Bia", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(guestPage.getByRole("button", { name: "Estou pronto" })).toBeVisible();
    await guestPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(guestPage.getByText("Pronto", { exact: true })).toBeVisible();
    await expect(guestPage.locator(".lobby-room-actions").getByRole("button")).toHaveCount(0);
    for (const client of [hostPage, guestPage]) {
      await expect.poll(() => musicState(client)).toMatchObject([{ playing: true }]);
    }
    await hostPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(hostPage.getByText("Os dois jogadores estão prontos.")).toBeVisible({ timeout: 5_000 });
    await hostPage.getByRole("button", { name: "Iniciar partida" }).click();
    await expect(hostPage.locator(".online-match-screen")).toBeVisible({ timeout: 15_000 });

    const root = hostPage.locator("html");
    await expect(root).toHaveAttribute("data-arena-loops", "1", { timeout: 10_000 });
    const guestRoot = guestPage.locator("html");
    await expect(guestRoot).toHaveAttribute("data-arena-loops", "1");
    for (const client of [hostPage, guestPage]) {
      await expect.poll(() => musicState(client)).toMatchObject([{ playing: false }]);
    }
    const [whistle, applause, curve, swerve, strings, surprise] = await Promise.all(
      ["whistle", "applause", "curve", "swerve", "strings", "crowd-oh"].map(file => sampleAttribute(hostPage, file)),
    );
    await hostPage.keyboard.press("2");
    await expect(root).toHaveAttribute(curve, /^[01]$/);
    await expect(guestRoot).toHaveAttribute(curve, /^[01]$/);
    for (const client of [root, guestRoot]) await expect(client).not.toHaveAttribute(surprise, /^[01]$/);
    await hostPage.mouse.move(550, 350);
    const serve = async () => {
      await hostPage.mouse.down();
      await expect.poll(async () => Number(await hostPage.getByLabel("Força do golpe").getAttribute("aria-valuenow")),
        { intervals: [50] }).toBeGreaterThanOrEqual(55);
      await hostPage.mouse.up();
    };
    await serve();
    await expect(hostPage.locator(".online-hit-quality")).toContainText(/Contato (Perfeito|Bom).*%/);
    await expect(guestRoot).toHaveAttribute(strings, /^[01]$/);
    await expect(guestRoot).toHaveAttribute(swerve, /^[01]$/);
    for (const client of [root, guestRoot]) await expect(client).toHaveAttribute(surprise, /^[01]$/);
    const point = hostPage.locator(".score-points").filter({ hasText: /^15$/ });
    const fault = hostPage.locator(".online-ball-event.is-serve_fault");
    await expect(fault.or(point).first()).toBeAttached();
    if (await fault.count()) {
      await expect(root).not.toHaveAttribute(whistle, /^[01]$/);
      await serve();
    }
    await expect(point).toBeAttached();
    for (const client of [root, guestRoot]) {
      await expect(client).toHaveAttribute(whistle, /^[01]$/);
      await expect(client).toHaveAttribute(applause, /^[01]$/);
    }
    await hostPage.getByRole("button", { name: "Sair da partida" }).click();
    await expect(root).toHaveAttribute("data-arena-loops", "0");
    await expect.poll(() => musicState(hostPage)).toMatchObject([{ playing: true }]);
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});
