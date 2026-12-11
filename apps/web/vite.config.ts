import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  cacheDir: "../../.vite/web",
  resolve: {
    alias: {
      "@tennis-duel/game-config": fileURLToPath(
        new URL("../../packages/game-config/src/training.ts", import.meta.url),
      ),
      "@tennis-duel/game-core": fileURLToPath(
        new URL("../../packages/game-core/src/training.ts", import.meta.url),
      ),
      "@tennis-duel/game-physics/training-world": fileURLToPath(
        new URL("../../packages/game-physics/src/training-world.ts", import.meta.url),
      ),
    },
  },
  optimizeDeps: {
    exclude: [
      "@tennis-duel/game-config",
      "@tennis-duel/game-core",
      "@tennis-duel/game-physics",
      "@tennis-duel/game-physics/training-world",
    ],
  },
  server: {
    host: "0.0.0.0",
  },
});
