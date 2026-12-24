#!/bin/bash
# Run as the project owner. Only the immutable server snapshot is installed as root.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
base=/opt/vuswaterworld-dev
release="$base/releases/$(date +%Y%m%d-%H%M%S)"
sudo install -d -m 755 "$release/web/dist"
sudo install -m 755 target/release/server "$release/server"
sudo cp -r --no-preserve=ownership web/dist/. "$release/web/dist/"
sudo ln -s "$release" "$base/current.next"
sudo mv -Tf "$base/current.next" "$base/current"
sudo systemctl restart vuswaterworld-dev.service
curl --noproxy '*' -fsS --retry 5 --retry-connrefused --retry-delay 1 http://127.0.0.1:19091/ -o /dev/null
