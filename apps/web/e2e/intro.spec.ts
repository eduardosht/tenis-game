import { expect, test } from "@playwright/test";

test("a abertura aguarda o arquivo, toca em tela cheia e revela o menu com fade", async ({ page }) => {
  let release!: () => void;
  const loading = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/intro.webm", async route => {
    await loading;
    await route.continue();
  });
  await page.goto("/");
  const intro = page.locator(".game-intro");
  const video = intro.locator("video");
  const menu = page.locator(".home-page");
  await expect(intro.getByRole("status")).toContainText("Carregando abertura");
  await expect(menu).toHaveJSProperty("inert", true);
  // The menu is mounted behind the film so it can appear during the fade.
  await expect(intro.getByRole("heading")).toHaveCount(0);
  await expect(video).toHaveJSProperty("paused", true);
  release();
  await expect(intro.getByRole("status")).toHaveCount(0);
  await expect(video).toHaveJSProperty("paused", false);
  await expect(video).toHaveJSProperty("muted", true);
  expect(await video.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() });
  const duration = await video.evaluate(v => v.duration);
  expect(duration).toBeGreaterThanOrEqual(5);
  expect(duration).toBeLessThanOrEqual(10);
  await intro.getByRole("button", { name: "Ativar som da abertura" }).click();
  await expect(video).toHaveJSProperty("muted", false);
  const fade = intro.evaluate(element => new Promise<boolean>(resolve => {
    element.addEventListener("transitionstart", () => resolve(element.querySelector("video")!.ended), { once: true });
  }));
  expect(await fade).toBe(true);
  await expect(intro).toHaveCount(0);
  await expect(menu).toBeFocused();
  await expect(menu).toHaveJSProperty("inert", false);
  await expect(menu.getByRole("heading", { name: /Tennis\s*Duel/i, level: 1 })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Menu principal" })).toBeVisible();
});

test("Esc libera o menu durante o carregamento", async ({ page }) => {
  await page.route("**/intro.webm", () => {});
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("Carregando abertura");
  await page.keyboard.press("Escape");
  await expect(page.locator(".home-page")).toBeFocused({ timeout: 2500 });
});

test("vídeo indisponível não bloqueia o menu", async ({ page }) => {
  await page.route("**/intro.webm", route => route.fulfill({ status: 404 }));
  await page.goto("/");
  await expect(page.locator(".home-page")).toBeFocused({ timeout: 2500 });
});

test("movimento reduzido e convites dispensam o download da abertura", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", request => {
    if (request.url().endsWith("/intro.webm")) requests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".home-page")).toBeFocused();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?roomId=invite-for-test");
  await expect(page.getByLabel("Seu nick")).toBeVisible();
  expect(requests).toEqual([]);
});

test("o celular recebe apenas o corte vertical e permite pular o vídeo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const downloads = new Set<string>();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/intro")) downloads.add(path);
  });
  await page.goto("/");
  const video = page.locator(".game-intro video");
  await expect(video).toHaveJSProperty("paused", false);
  await expect(video).toHaveJSProperty("videoHeight", 1440);
  expect([...downloads]).toEqual(["/intro-portrait.webm"]);
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator(".home-page")).toBeFocused();
});
