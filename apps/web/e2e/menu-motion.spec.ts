import { expect, test, type Page } from "@playwright/test";
import { openMenu } from "./open-menu";

async function offsets(page: Page) {
  return page.locator(".home-arena").evaluate(scene =>
    [".menu-court", ".menu-runner", ".menu-flight"].map(name => {
      const style = getComputedStyle(scene.querySelector(name)!);
      return new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform).m41;
    }));
}

test("a bola e o Bean se deslocam em profundidades diferentes e o menu permanece fixo", async ({ page }) => {
  await openMenu(page);
  const arena = page.locator(".home-arena");
  await expect(arena).toHaveAttribute("data-layered", "true");
  await expect(page.locator(".home-page")).toBeFocused();
  const menu = page.getByRole("navigation", { name: "Menu principal" });
  const initial = await menu.boundingBox();
  await page.mouse.move(5, 250);
  await expect.poll(async () => {
    const [court, bean, ball] = await offsets(page);
    return court > 1 && bean > court && ball > bean;
  }).toBe(true);
  await page.mouse.move(page.viewportSize()!.width - 5, 350);
  await expect.poll(async () => {
    const [court, bean, ball] = await offsets(page);
    return court < -1 && bean < court && ball < bean;
  }).toBe(true);
  expect(await menu.boundingBox()).toEqual(initial);
  await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent("pointerleave")));
  await expect.poll(() => offsets(page)).toEqual([0, 0, 0]);
});

test("opções pausam a cena e a preferência de reduzir movimento vale sem recarregar", async ({ page }) => {
  await openMenu(page);
  const scene = page.locator(".home-arena");
  await page.getByRole("button", { name: "Opções do jogo" }).click();
  await expect(scene).toHaveAttribute("data-paused", "");
  await page.getByRole("checkbox", { name: /Reduzir animações/ }).check();
  await page.keyboard.press("Escape");
  await page.mouse.move(30, 250);
  expect(await offsets(page)).toEqual([0, 0, 0]);
  expect(await scene.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0);
  await page.getByRole("button", { name: "Opções do jogo" }).click();
  await page.getByRole("checkbox", { name: /Reduzir animações/ }).uncheck();
  await page.keyboard.press("Escape");
  await expect.poll(() => scene.evaluate(e =>
    e.getAnimations({ subtree: true }).some(a => a.playState === "running"))).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => scene.evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0);
});

test("se o fundo em camadas falhar, a ilustração original e as ações continuam disponíveis", async ({ page }) => {
  await page.route("**/menu-court.jpg", route => route.abort());
  await openMenu(page);
  await expect(page.locator(".home-arena > img:first-child")).toBeVisible();
  await expect(page.locator(".menu-scene")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "JOGAR ONLINE" })).toBeEnabled();
});
