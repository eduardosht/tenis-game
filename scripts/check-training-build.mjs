import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { preview } from "vite";

// Serve the actual build, without HMR or the development training test API.
const server = await preview({
  root: "apps/web",
  configFile: false,
  preview: { host: "127.0.0.1", port: 5198, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  const page = await browser.newPage();
  const errors = [];
  const modules = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    const path = new URL(response.url()).pathname;
    if (response.status() >= 400) errors.push(path);
    if (path.endsWith(".js")) modules.push(path);
  });
  await page.goto("http://127.0.0.1:5198/");
  const training = page.getByRole("button", { name: /Treino/i });
  await training.waitFor();
  assert.ok(!modules.some(path => /rapier-|TrainingScene-|colyseus-sdk/.test(path)));
  await training.click();
  await page.getByText("Simulação ativa", { exact: true }).waitFor();
  await page.waitForFunction(() => Number(document.querySelector(".training-score div strong")?.textContent) > 0);
  const assets = modules.filter(path => /rapier-|TrainingScene-/.test(path));
  assert.equal(assets.filter(path => path.includes("rapier-")).length, 1);
  assert.equal(assets.filter(path => path.includes("TrainingScene-")).length, 1);
  assert.ok(!modules.some(path => path.includes("colyseus-sdk")));
  // Measure browser frame delivery separately from the server simulation rate.
  const frames = await page.evaluate(async () => {
    const times = [];
    const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const start = await nextFrame();
    let previous = start;
    while (previous - start < 5000) {
      const current = await nextFrame();
      times.push(current - previous);
      previous = current;
    }
    const canvas = document.querySelector("canvas");
    times.sort((a, b) => a - b);
    return {
      width: canvas.width, height: canvas.height,
      samples: times.length,
      fps: Number((times.length * 1000 / (previous - start)).toFixed(1)),
      p95FrameMs: Number(times[Math.ceil(times.length * 0.95) - 1].toFixed(1)),
    };
  });
  assert.deepEqual(errors, []);
  console.log({ assets, errors, frames });
} finally {
  await browser?.close();
  await server.close();
}
