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
      "@tennis-duel/game-protocol/input-session-guard": fileURLToPath(
        new URL("./packages/game-protocol/src/input-session-guard.ts", import.meta.url),
      ),
      "@tennis-duel/game-protocol": fileURLToPath(
        new URL("./packages/game-protocol/src/index.ts", import.meta.url),
      ),
      "@tennis-duel/game-physics/match-world": fileURLToPath(
        new URL("./packages/game-physics/src/match-world.ts", import.meta.url),
      ),
    },
  },
  test: {
    include: ["apps/**/*.test.ts", "packages/**/*.test.ts"],
    environment: "node",
  },
});
