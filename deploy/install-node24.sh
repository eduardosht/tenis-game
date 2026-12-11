#!/usr/bin/env bash
set -euo pipefail

command -v curl >/dev/null
command -v python3 >/dev/null
command -v sha256sum >/dev/null
command -v tar >/dev/null

case "$(uname -m)" in
  x86_64) node_arch="x64" ;;
  aarch64|arm64) node_arch="arm64" ;;
  *) echo "Arquitetura sem pacote configurado: $(uname -m)" >&2; exit 1 ;;
esac

node_version="$(python3 - <<'PY'
import json
import urllib.request

with urllib.request.urlopen("https://nodejs.org/dist/index.json", timeout=20) as response:
    releases = json.load(response)

for release in releases:
    if release["version"].startswith("v24."):
        print(release["version"])
        break
else:
    raise SystemExit("Nenhuma versão Node.js 24 encontrada no índice oficial.")
PY
)"
archive="node-${node_version}-linux-${node_arch}.tar.xz"
download_url="https://nodejs.org/dist/${node_version}"
temporary_dir="$(mktemp -d)"
install_dir="${HOME}/.local/node/${node_version}"
trap 'rm -rf "$temporary_dir"' EXIT

curl --fail --silent --show-error --location "${download_url}/${archive}" -o "${temporary_dir}/${archive}"
curl --fail --silent --show-error --location "${download_url}/SHASUMS256.txt" -o "${temporary_dir}/SHASUMS256.txt"
(cd "${temporary_dir}" && grep -F "  ${archive}" SHASUMS256.txt | sha256sum --check)

mkdir -p "${install_dir}"
tar -xJf "${temporary_dir}/${archive}" -C "${install_dir}" --strip-components=1
mkdir -p "${HOME}/.local/bin"
ln -sfn "${install_dir}" "${HOME}/.local/node/current"
export PATH="${HOME}/.local/node/current/bin:${HOME}/.local/bin:${PATH}"
"${install_dir}/bin/corepack" enable --install-directory "${HOME}/.local/bin"
"${install_dir}/bin/corepack" prepare pnpm@10.32.1 --activate

printf 'Node.js: '
"${HOME}/.local/node/current/bin/node" --version
printf 'pnpm: '
"${HOME}/.local/bin/pnpm" --version
