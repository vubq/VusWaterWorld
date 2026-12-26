#!/usr/bin/python3
"""Provision a role-bound database and rehearse restores before switching a release."""

import argparse
import hashlib
import os
import secrets
import sqlite3
import subprocess
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def pg(*args, **kwargs):
    return subprocess.run(["sudo", "-u", "postgres", *args], check=True, **kwargs)


def sql(db, query):
    return pg(
        "psql",
        "-XqAt",
        "-v",
        "ON_ERROR_STOP=1",
        "-d",
        db,
        input=query,
        text=True,
        stdout=subprocess.PIPE,
    ).stdout.strip()


def migrate(source, db, role):
    # Bind data using parameters. Never interpolate legacy keys into SQL or logs.
    import pwd

    import psycopg2

    legacy = sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)
    if (
        legacy.execute("PRAGMA integrity_check").fetchall() != [("ok",)]
        or legacy.execute("PRAGMA user_version").fetchone() != (2,)
        or legacy.execute("SELECT name FROM environment").fetchall() != [(role,)]
    ):
        raise SystemExit("Legacy environment or schema mismatch")
    snapshots = legacy.execute(
        "SELECT 1 FROM sqlite_master WHERE name='dev_snapshots'"
    ).fetchone()
    if snapshots and role != "dev":
        raise SystemExit("Unexpected DEV snapshots")
    user = pwd.getpwnam("postgres")
    os.setgroups([])
    os.setgid(user.pw_gid)
    os.setuid(user.pw_uid)
    with (
        psycopg2.connect(dbname=db, host="/var/run/postgresql") as dest,
        dest.cursor() as cur,
    ):
        for key, rev, fmt, data in legacy.execute(
            "SELECT id,revision,format_version,data FROM saves ORDER BY rowid"
        ):
            raw = bytes.fromhex(key)
            if len(raw) != 16:
                raise SystemExit("Unexpected key format")
            cur.execute(
                "INSERT INTO accounts(code_hash) VALUES(%s) RETURNING id",
                (hashlib.sha256(raw).digest(),),
            )
            account = cur.fetchone()[0]
            cur.execute(
                "INSERT INTO saves(account_id,revision,format_version,data) VALUES(%s,%s,%s,%s)",
                (account, rev, fmt, data),
            )
            if snapshots:
                for name, version, body in legacy.execute(
                    "SELECT name,format_version,data FROM dev_snapshots WHERE save_id=?",
                    (key,),
                ):
                    cur.execute(
                        "INSERT INTO dev_snapshots VALUES(%s,%s,%s,%s)",
                        (account, name, version, body),
                    )
        for table in ["saves"] + (["dev_snapshots"] if snapshots else []):
            cur.execute("SELECT count(*) FROM " + table)
            if (
                cur.fetchone()
                != legacy.execute("SELECT count(*) FROM " + table).fetchone()
            ):
                raise SystemExit("Row count mismatch")


def backup(unit):
    folder = Path("/var/backups") / unit
    folder.mkdir(mode=0o700, exist_ok=True)
    target = folder / datetime.now().strftime("%Y%m%d-%H%M%S-%f.dump")
    with target.open("xb") as stream:
        pg("pg_dump", "-Fc", "--no-owner", "--no-privileges", unit, stdout=stream)
    print("Backup:", target, flush=True)
    return target


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "mode", choices=["preflight", "activate", "backup", "import-copy"]
    )
    parser.add_argument("role", choices=["dev", "production"])
    parser.add_argument("binary", nargs="?")
    parser.add_argument("copy", nargs="?")
    args = parser.parse_args()
    role = args.role
    unit = "vuswaterworld-" + role
    os.umask(0o077)
    if args.mode == "import-copy":
        if not args.copy.startswith(unit + "-check-"):
            raise SystemExit("Expected staging database")
        return migrate(Path(args.binary), args.copy, role)
    exists = sql("postgres", f"SELECT 1 FROM pg_database WHERE datname='{unit}'")
    marker = Path("/opt") / unit / "postgres-enabled"
    if not exists and marker.exists():
        raise SystemExit("PostgreSQL database missing. Refusing to re-import stale SQLite.")
    if args.mode == "backup":
        if not exists:
            raise SystemExit("Missing database")
        backup(unit)
        return
    if args.mode == "activate" and exists:
        raise SystemExit("Refusing to replace an existing database")
    if not sql("postgres", f"SELECT 1 FROM pg_roles WHERE rolname='{unit}'"):
        pg("createuser", "--no-superuser", "--no-createdb", "--no-createrole", unit)
    if not sql(
        "postgres",
        f"SELECT 1 FROM pg_roles WHERE rolname='{unit}' AND rolcanlogin "
        "AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)",
    ):
        raise SystemExit("Unsafe runtime role")
    staging = unit + "-check-" + secrets.token_hex(6)
    pg("createdb", "-T", "template0", staging)
    keep = False
    try:
        sql(
            staging,
            f'REVOKE ALL ON DATABASE "{staging}" FROM PUBLIC; GRANT CONNECT ON DATABASE "{staging}" TO "{unit}";',
        )
        if exists:
            with backup(unit).open("rb") as stream:
                pg("pg_restore", "-xO", "--exit-on-error", "-d", staging, stdin=stream)
        else:
            files = ROOT / "migrations/postgres"
            ddl = (files / "001_accounts.sql").read_text()
            if role == "dev":
                ddl += (files / "dev_snapshots.sql").read_text()
            sql(
                staging,
                f"BEGIN; {ddl} INSERT INTO environment(name,schema_version) VALUES('{role}',1); COMMIT;",
            )
            source = Path("/var/lib") / unit / (role + ".sqlite")
            if source.exists():
                copy = subprocess.check_output(
                    [
                        "/usr/bin/python3",
                        str(Path(__file__).with_name("backup.py")),
                        role,
                    ],
                    text=True,
                ).strip()
                print("Legacy backup:", copy, flush=True)
                subprocess.run(
                    ["/usr/bin/python3", __file__, "import-copy", role, copy, staging],
                    check=True,
                )
            elif (Path("/opt") / unit / "current").is_symlink():
                raise SystemExit("Missing data for existing deployment")
        # FOR UPDATE at sign-in needs UPDATE on at least one column of accounts.
        sql(
            staging,
            f'''REVOKE CREATE ON SCHEMA public FROM PUBLIC;
            GRANT SELECT ON environment, accounts TO "{unit}";
            GRANT UPDATE(created_at) ON accounts TO "{unit}";
            GRANT SELECT,INSERT,DELETE ON sessions TO "{unit}";
            GRANT SELECT,INSERT,UPDATE ON saves TO "{unit}";''',
        )
        if role == "dev":
            sql(staging, f'GRANT SELECT,INSERT ON dev_snapshots TO "{unit}"')
        subprocess.run(
            [
                "systemd-run",
                "--wait",
                "--pipe",
                "--collect",
                "--quiet",
                "-p",
                "DynamicUser=yes",
                "-p",
                "User=" + unit,
                "-E",
                "GAME_ENV=" + role,
                args.binary,
                "--check-db",
                staging,
            ],
            check=True,
        )
        if args.mode == "activate":
            sql("postgres", f'ALTER DATABASE "{staging}" RENAME TO "{unit}"')
            keep = True
            marker.touch(mode=0o600,exist_ok=True)
        elif not exists:
            # Tell the release script to stop the old writer and repeat on a final backup.
            return 10
    finally:
        if not keep:
            pg("dropdb", staging)


if __name__ == "__main__":
    raise SystemExit(main())
