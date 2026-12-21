import { expect, test } from "@playwright/test";

test("mesmo com o vídeo em cache, a espera permite ativar o som antes do saque", async ({ page }) => {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const loader = document.querySelector(".intro-loader");
      if (!loader) return;
      observer.disconnect();
      performance.mark("intro-loader");
      document.querySelector("video")!.addEventListener("playing", () => {
        performance.measure("intro-wait", "intro-loader");
      }, { once: true });
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto("/");
  await expect(page.locator(".game-intro video")).toHaveJSProperty("paused", false);
  await page.reload();
  await expect(page.getByRole("progressbar")).toBeVisible();
  await page.getByRole("button", { name: "Ativar som da abertura" }).click();
  await page.waitForFunction(() => performance.getEntriesByName("intro-wait").length > 0);
  expect(await page.evaluate(() => performance.getEntriesByName("intro-wait")[0]!.duration)).toBeGreaterThanOrEqual(1250);
  await expect(page.locator(".game-intro video")).toHaveJSProperty("muted", false);
});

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
  await expect(intro.getByRole("progressbar")).toBeVisible();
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
  expect(duration).toBeCloseTo(9.6, 1);
  await expect(video).toHaveJSProperty("videoWidth", 1440);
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

test("pular durante o download não dispensa a abertura no próximo acesso", async ({ page }) => {
  await page.route("**/intro.webm", () => {});
  await page.goto("/");
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator(".home-page")).toBeFocused();
  await page.reload();
  await expect(page.getByRole("progressbar", { name: "Download da abertura" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".home-page")).toBeFocused();
});

test("ativar o som no carregamento permite ouvir a primeira batida", async ({ page }) => {
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/intro.webm", async route => {
    await ready;
    await route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ativar som da abertura" }).click();
  release();
  const video = page.locator(".game-intro video");
  await expect(video).toHaveJSProperty("paused", false);
  await expect(video).toHaveJSProperty("muted", false);
  await page.getByRole("button", { name: "Silenciar abertura" }).click();
  await expect(video).toHaveJSProperty("muted", true);
  await page.keyboard.press("Escape");
  await expect(page.locator(".home-page")).toBeFocused();
});

test("Esc libera o menu durante o carregamento", async ({ page }) => {
  await page.route("**/intro.webm", () => {});
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("Carregando abertura");
  await page.keyboard.press("Escape");
  await expect(page.locator(".home-page")).toBeFocused({ timeout: 2500 });
});

test("se o navegador recusar o som, a abertura continua sem áudio", async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLVideoElement.prototype.play;
    HTMLVideoElement.prototype.play = function () {
      if (!this.muted) return Promise.reject(new DOMException("Autoplay bloqueado", "NotAllowedError"));
      return play.call(this);
    };
  });
  let release!: () => void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/intro.webm", async route => {
    await ready;
    await route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ativar som da abertura" }).click();
  release();
  const video = page.locator(".game-intro video");
  await expect(video).toHaveJSProperty("paused", false);
  await expect(video).toHaveJSProperty("muted", true);
  await expect(page.getByRole("button", { name: "Ativar som da abertura" })).toBeVisible();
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
  expect(await video.evaluate(v => v.duration)).toBeCloseTo(9.6, 1);
  expect([...downloads]).toEqual(["/intro-portrait.webm"]);
  await page.getByRole("button", { name: "Pular abertura" }).click();
  await expect(page.locator(".home-page")).toBeFocused();
});
