import { expect, test } from "@playwright/test";

test("multiplayer lobby entry and bundled Colyseus SDK are available", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Jogar com um amigo" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const browserWindow = window as typeof window & { Colyseus?: { Client?: unknown } };
    return typeof browserWindow.Colyseus?.Client === "function";
  })).toBe(true);

  await page.getByRole("button", { name: "Jogar com um amigo" }).click();
  await expect(page.getByRole("heading", { name: "Chame alguém para a quadra." })).toBeVisible();
  await expect(page.getByLabel("Seu nome")).toBeVisible();
  await expect(page.getByRole("button", { name: "Criar sala e gerar convite" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Entrar na sala" })).toBeVisible();
});

test("two players can enter the authoritative online match", async ({ browser, baseURL }) => {
  const hostPage = await browser.newPage();
  const guestPage = await browser.newPage();
  try {
    await hostPage.goto(baseURL ?? "/");
    await hostPage.getByRole("button", { name: "Jogar com um amigo" }).click();
    await hostPage.getByLabel("Seu nome").fill("Ana");
    await hostPage.getByRole("button", { name: "Criar sala e gerar convite" }).click();

    const inviteInput = hostPage.getByLabel("Link do convite");
    await expect(inviteInput).toBeVisible({ timeout: 10_000 });
    const inviteUrl = await inviteInput.inputValue();
    await guestPage.goto(inviteUrl);
    await guestPage.getByRole("button", { name: "Jogar com um amigo" }).click();
    await guestPage.getByLabel("Seu nome").fill("Bia");
    await guestPage.getByRole("button", { name: "Entrar na sala" }).click();

    await expect(hostPage.getByText("Bia", { exact: true })).toBeVisible({ timeout: 10_000 });
    await hostPage.getByRole("button", { name: "Estou pronto" }).click();
    await guestPage.getByRole("button", { name: "Estou pronto" }).click();
    await expect(hostPage.getByText("Os dois jogadores estão prontos.")).toBeVisible({ timeout: 5_000 });
    await hostPage.getByRole("button", { name: "Iniciar partida" }).click();

    await expect(hostPage.getByRole("button", { name: "Sair da partida" })).toBeVisible({ timeout: 15_000 });
    await expect(guestPage.getByRole("button", { name: "Sair da partida" })).toBeVisible({ timeout: 15_000 });
    await expect(hostPage.locator(".online-score")).toContainText("Sets 0-0");
    await expect(guestPage.locator(".online-match-hint")).toContainText("WASD mover");

    await hostPage.keyboard.down("w");
    await expect.poll(async () => {
      const hint = await hostPage.locator(".online-match-hint").textContent();
      return Number(hint?.match(/Confirma.{0,4}\s+(\d+)/u)?.[1] ?? 0);
    }, { timeout: 5_000 }).toBeGreaterThan(0);
    await hostPage.keyboard.up("w");
  } finally {
    await Promise.all([hostPage.close(), guestPage.close()]);
  }
});
