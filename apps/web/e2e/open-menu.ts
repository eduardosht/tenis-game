import type { Page } from "@playwright/test";

export async function openMenu(page: Page, url = "/") {
  await page.goto(url);
  await page.getByRole("button", { name: "Pular abertura" }).click();
}
