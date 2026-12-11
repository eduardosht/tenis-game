import { defineConfig, devices } from "@playwright/test";

const chromiumExecutablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:5173";
const port = new URL(baseURL).port || "5173";
const webServerCommand = process.env.PLAYWRIGHT_BASE_URL
  ? `pnpm --filter @tennis-duel/web dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`
  : "pnpm dev";
const desktopChromium = {
  ...devices["Desktop Chrome"],
  ...(chromiumExecutablePath ? { launchOptions: { executablePath: chromiumExecutablePath } } : {}),
};

export default defineConfig({
  testDir: "./apps/web/e2e",
  outputDir: "./coverage/playwright",
  fullyParallel: false,
  reporter: "list",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: desktopChromium },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "edge", use: { ...devices["Desktop Chrome"], channel: "msedge" } },
  ],
  webServer: {
    command: webServerCommand,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
