#!/bin/bash
set -euo pipefail
[[ $# == 1 ]] || { echo 'Expected one TOML file or reset' >&2; exit 2; }
directory=/etc/vuswaterworld-dev
target=$directory/balance.toml
temp=$(mktemp)
trap 'unlink "$temp"' EXIT
if [[ $1 != reset ]]; then cat -- "$1" > "$temp"; fi
GAME_ENV=dev /opt/vuswaterworld-dev/current/server --check-balance "$temp"
sudo install -d -m755 "$directory"
sudo install -m644 "$temp" "$target.next"
sudo mv -Tf "$target.next" "$target"
sudo systemctl restart vuswaterworld-dev.service
curl --noproxy '*' -fsS --retry 5 --retry-connrefused --retry-delay 1 http://127.0.0.1:19091/ -o /dev/null
sudo systemctl start vuswaterworld-dev-serve.service
