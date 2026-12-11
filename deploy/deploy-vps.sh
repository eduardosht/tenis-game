#!/usr/bin/env bash
set -euo pipefail

export PATH="${HOME}/.local/node/current/bin:${HOME}/.local/bin:${PATH}"

app_dir="${APP_DIR:-${HOME}/tenis-game}"
web_root="${WEB_ROOT:-/var/www/tennis-duel}"
game_server_url="${VITE_GAME_SERVER_URL:-https://matches.wezoa.com.br}"
release_id="$(date -u +%Y%m%d%H%M%S)"

cd "${app_dir}"
git pull --ff-only origin main
corepack pnpm install --frozen-lockfile
VITE_GAME_SERVER_URL="${game_server_url}" corepack pnpm build

sudo install -d -o root -g www-data -m 0755 "${web_root}/releases/${release_id}"
sudo cp -a apps/web/dist/. "${web_root}/releases/${release_id}/"
sudo ln -sfn "releases/${release_id}" "${web_root}/current"
sudo systemctl enable tennis-duel
sudo systemctl restart tennis-duel
for attempt in {1..30}; do
  if curl --fail --silent --show-error http://127.0.0.1:2567/health; then
    break
  fi
  if [[ "${attempt}" -eq 30 ]]; then
    echo "Servidor não respondeu ao health check após 30 segundos." >&2
    exit 1
  fi
  sleep 1
done
printf '\nPublicado release %s\n' "${release_id}"
