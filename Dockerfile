FROM node:24-bookworm-slim AS workspace

ENV PNPM_HOME="/pnpm"
ENV PATH="${PNPM_HOME}:${PATH}"

RUN corepack enable
WORKDIR /workspace

COPY . .
RUN pnpm install --no-frozen-lockfile

FROM workspace AS development
EXPOSE 5173 2567
CMD ["pnpm", "--filter", "@tennis-duel/game-server", "dev"]

FROM workspace AS server
ENV NODE_ENV=production
EXPOSE 2567
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 2567) + '/health').then((response) => process.exit(response.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["pnpm", "--filter", "@tennis-duel/game-server", "start"]
