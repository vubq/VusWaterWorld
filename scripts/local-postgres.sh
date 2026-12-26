#!/bin/bash
# Private, socket-only PostgreSQL for local development and isolated browser tests.
set -euo pipefail
export PATH="$(pg_config --bindir):$PATH"
root=${GAME_PG_SOCKET:-"$HOME/.local/share/vuswaterworld-local"}
[[ "$root" == /* && "$root" != /var/* && "$root" != /run/* ]] || exit 2
export PGHOST="$root" PGPORT=5432 PGUSER="$(id -un)" PGDATABASE=vuswaterworld-local
case "${1:-}" in
  start)
    mkdir -p -m700 "$root"
    [[ -O "$root" && $(stat -c %a "$root") == 700 ]] || exit 2
    if [[ ! -e "$root/data/PG_VERSION" ]]; then
      initdb -D "$root/data" --auth-local=peer --auth-host=reject --encoding=UTF8 --locale=C > /dev/null
    fi
    if ! pg_ctl -D "$root/data" status >/dev/null; then
      pg_ctl -D "$root/data" -l "$root/pg.log" -o "-k '$root' -p 5432 -c listen_addresses=''" -w start
    fi
    if ! psql -XqAt -d postgres -c "SELECT 1 FROM pg_database WHERE datname='vuswaterworld-local'" | grep -qx 1; then
      createdb "$PGDATABASE"
      psql -Xq -1 -v ON_ERROR_STOP=1 -f migrations/postgres/001_accounts.sql \
        -c "INSERT INTO environment(name,schema_version) VALUES('local',1)"
    fi ;;
  stop) pg_ctl -D "$root/data" -m fast -w stop ;;
  create)
    [[ -t 1 ]] || exit 2
    python3 - <<'PY'
import hashlib, secrets, subprocess
raw=secrets.token_bytes(16)
digest=hashlib.sha256(raw).hexdigest()
subprocess.run(['psql','-XqAt','-v','ON_ERROR_STOP=1'],check=True,text=True,
    input=f"INSERT INTO accounts(code_hash) VALUES(decode('{digest}','hex')) RETURNING id")
print(raw.hex('-',4).upper())
PY
    ;;
  *) echo "local-postgres.sh start|create|stop" >&2; exit 2 ;;
esac
