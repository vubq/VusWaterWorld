#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
role=${1:?dev or production}
case "$role" in
  dev) port=19091 ;;
  production) port=19092 ;;
  *) exit 2 ;;
esac
[[ $(git branch --show-current) == "$role" ]] || { echo "Expected branch $role" >&2; exit 1; }
commit=$(git rev-parse HEAD)
if [[ $role == production ]]; then
  [[ -z $(git status --porcelain) && $(git ls-remote origin refs/heads/production | cut -f1) == "$commit" ]] ||
    { echo "Production requires clean, published production HEAD" >&2; exit 1; }
  npm ci
  npm run check
else
  node scripts/cargo.mjs build --release -p dev-admin --locked
fi
npm run build
base=/opt/vuswaterworld-$role
unit=vuswaterworld-$role
release="$base/releases/$(date +%Y%m%d-%H%M%S)"
state=/var/lib/$unit
db=$state/$role.sqlite
scratch=$(mktemp -d)
cleanup() {
  for file in "$scratch"/copy.sqlite{,-shm,-wal}; do
    if [[ -f $file ]]; then unlink "$file"; fi
  done
  rmdir "$scratch"
}
trap cleanup EXIT
sudo install -d -m 755 "$base/releases"
sudo mkdir -m 755 "$release"
sudo install -d -m 755 "$release/web/dist"
sudo install -m 755 target/release/server "$release/server"
if [[ $role == dev ]]; then
  sudo install -m 755 target/release/dev-admin "$release/dev-admin"
fi
sudo cp -r --no-preserve=ownership web/dist/. "$release/web/dist/"
sudo find "$release/web/dist" -type d -exec chmod 755 '{}' +
sudo find "$release/web/dist" -type f -exec chmod 644 '{}' +
sudo test -s "$release/web/dist/index.html"
if [[ -n $(git status --porcelain) || $(git rev-parse HEAD) != "$commit" ]]; then
  [[ $role == dev ]] || { echo "Checkout changed during build" >&2; exit 1; }
  commit="$commit-dirty"
fi
printf '%s\n' "$commit" | sudo tee "$release/REVISION" >/dev/null

# The first DEV cutover adopts its legacy world.sqlite after a verified backup.
legacy=false
if [[ $role == dev ]] && ! sudo test -f "$db" && sudo test -f "$state/world.sqlite"; then
  legacy=true
fi
if sudo test -f "$db" || $legacy; then
  backup=$(sudo python3 deploy/shared/backup.py "$role")
  echo "Backup: $backup"
  sudo cat "$backup" > "$scratch/copy.sqlite"
  GAME_ENV="$role" "$release/server" --check-db "$scratch/copy.sqlite"
elif [[ -L $base/current ]]; then
  echo "Refusing to start an empty replacement DB" >&2
  exit 1
fi

if $legacy; then
  sudo systemctl stop "$unit.service"
  # Keep all frames together even if SQLite did not checkpoint on shutdown.
  for suffix in '' -wal -shm; do
    if sudo test -f "$state/world.sqlite$suffix"; then
      sudo mv -T "$state/world.sqlite$suffix" "$db$suffix"
    fi
  done
fi
sudo ln -s "$release" "$base/current.next"
sudo mv -Tf "$base/current.next" "$base/current"
sudo systemctl restart "$unit.service"
curl --noproxy '*' -fsS --retry 6 --retry-connrefused --retry-delay 1 "http://127.0.0.1:$port/" | cmp - web/dist/index.html
sudo systemctl enable --now "$unit-serve.timer"
sudo systemctl start "$unit-serve.service"
if ! systemctl is-active --quiet "$unit-serve.service"; then
  echo "Local HTTP ready. Public Funnel pending node authentication or configuration." >&2
fi
echo "$role $release $commit"
