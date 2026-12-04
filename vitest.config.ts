import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@tennis-duel/game-config": fileURLToPath(
        new URL("./packages/game-config/src/training.ts", import.meta.url),
      ),
      "@tennis-duel/game-core": fileURLToPath(
        new URL("./packages/game-core/src/training.ts", import.meta.url),
      ),
    },
  },
  test: {
    include: ["apps/**/*.test.ts", "packages/**/*.test.ts"],
    environment: "node",
  },
});
