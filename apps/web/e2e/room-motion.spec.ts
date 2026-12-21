import { expect, test, type Page } from "@playwright/test";
import { openMenu } from "./open-menu";

async function checkLayers(page: Page) {
  const scene = page.locator(".lobby-arena");
  await expect(scene).toHaveAttribute("data-layered", "true");
  const card = page.locator(".lobby-connect-card");
  await expect.poll(() => card.evaluate(el => el.getAnimations().length)).toBe(0);
  const fixed = await card.boundingBox();
  for (const side of [-1, 1]) {
    await page.mouse.move(side === 1 ? page.viewportSize()!.width - 5 : 5, 200);
    await expect.poll(() => scene.evaluate((el, sign) => {
      const [court, players, ball] = [".room-court", ".room-players", ".room-ball"].map(selector => {
        const matrix = getComputedStyle(el.querySelector(selector)!).transform;
        return matrix === "none" ? 0 : -sign * new DOMMatrixReadOnly(matrix).m41;
      });
      return court > 1 && players > court && ball > players;
    }, side)).toBe(true);
    expect(await card.boundingBox()).toEqual(fixed);
  }
}

test("criar e entrar com código mantêm o nick e a paralaxe sem deslocar os controles", async ({ page }) => {
  await openMenu(page);
  await page.getByRole("button", { name: /JOGAR ONLINE/ }).click();
  await page.getByLabel("Seu nick").fill("Ana");
  await checkLayers(page);
  await page.getByRole("button", { name: "Entrar com convite" }).click();
  await expect(page.getByLabel("Seu nick")).toHaveValue("Ana");
  await expect(page.getByLabel("Convite ou código da sala")).toBeVisible();
  await checkLayers(page);
});

test("o convite direto reage ao ponteiro e respeita a redução de movimento", async ({ page }) => {
  await page.goto("/?roomId=previa");
  await checkLayers(page);
  const action = page.getByRole("button", { name: "Entrar na sala" });
  await action.hover();
  if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
    await expect.poll(() => action.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42)).toBe(-2);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  const arena = page.locator(".lobby-arena");
  await expect(arena).toHaveAttribute("data-paused", "");
  await expect.poll(() => arena.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(action).toHaveCSS("transform", "none");
  await page.mouse.move(10, 100);
  await expect(arena.locator(".room-ball")).toHaveCSS("transform", "none");
});

test("em tela estreita a falha da quadra mantém a arte original e os controles", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 620 });
  await page.route("**/room-create-court.jpg", route => route.abort());
  await openMenu(page);
  await page.getByRole("button", { name: /JOGAR ONLINE/ }).click();
  await expect(page.locator(".lobby-background")).toBeVisible();
  await expect(page.locator(".room-stage")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Criar sala e gerar convite" })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
