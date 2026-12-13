import { expect, test } from "@playwright/test";

test("menu principal apresenta as opcoes do jogo sobre a arena", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Menu principal" })).toBeVisible();
  await expect(page.getByRole("button", { name: /JOGAR ONLINE/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Treino/i })).toBeVisible();
  await expect(page.locator(".home-arena")).toBeVisible();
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
    await hostPage.getByRole("group", { name: "Espaço do Time Slow" }).getByRole("button", { name: "3" }).click();
    await expect(hostPage.getByText("Time Slow no espaço 3")).toBeVisible();
    await expect(guestPage.getByText("Time Slow no espaço 3")).toBeVisible();
    await guestPage.getByRole("button", { name: "Estou pronto" }).click();
    await hostPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(hostPage.getByText("Os dois jogadores estão prontos.")).toBeVisible({ timeout: 5_000 });
    await hostPage.getByRole("button", { name: "Iniciar partida" }).click();

    await expect(hostPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 15_000 });
    await expect(guestPage.getByTestId("online-player-positions")).toBeVisible({ timeout: 15_000 });
    await expect(hostPage.locator(".online-match-hint")).toContainText("3 Time Slow");
    await expect(guestPage.locator(".online-match-hint")).toContainText("1 Time Slow");
    const hostStart = await readPositions(hostPage);
    const guestStart = await readPositions(guestPage);
    expect(hostStart).toBe(guestStart);
    expect(hostStart).toMatch(/player1:[^|]+\|player2:[^|]+/);
    const z1 = Number(hostStart?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    const z2 = Number(hostStart?.match(/player2:[^,]+,([^|]+)/)?.[1]);
    expect(z1).toBeGreaterThan(0);
    expect(z2).toBeLessThan(0);

    await hostPage.keyboard.down("w");
    await expect.poll(async () => {
      const snapshot = await readPositions(hostPage);
      return Number(snapshot?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    }, { timeout: 5_000 }).toBeLessThan(z1);
    await hostPage.keyboard.up("w");
    const stoppedAt = Number((await readPositions(hostPage))?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    await hostPage.waitForTimeout(180);
    const stoppedAfter = Number((await readPositions(hostPage))?.match(/player1:[^,]+,([^|]+)/)?.[1]);
    expect(Math.abs(stoppedAfter - stoppedAt)).toBeLessThan(0.3);

    await guestPage.keyboard.down("w");
    await expect.poll(async () => {
      const snapshot = await readPositions(guestPage);
      return Number(snapshot?.match(/player2:[^,]+,([^|]+)/)?.[1]);
    }, { timeout: 5_000 }).toBeGreaterThan(z2);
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
    }, { timeout: 5_000 }).toBe(true);

    await guestPage.keyboard.press("1");
    await expect(hostPage.locator(".online-match-screen")).toHaveClass(/is-time-slow/, { timeout: 5_000 });
    await expect(guestPage.locator(".online-match-screen")).toHaveClass(/is-time-slow/, { timeout: 5_000 });
    await expect(guestPage.getByText("TIME SLOW · VOCÊ ATIVOU")).toBeVisible();
    await expect.poll(async () => Number(await guestPage.locator(".online-stamina [role=progressbar]").getAttribute("aria-valuenow")), { timeout: 5_000 })
      .toBeLessThan(80);
    await expect(guestPage.getByLabel(/Recarga Time Slow \d+ segundos/)).toBeVisible({ timeout: 5_000 });

    await guestPage.getByRole("button", { name: "Sair da partida" }).click();
    await expect(guestPage.getByRole("alert")).toHaveCount(0);
    expect(guestErrors).toEqual([]);
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});
