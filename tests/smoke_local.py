"""Build first (npm run build), then run with a Python that has Playwright installed.
This wrapper will only start a fresh synthetic local world. It never targets an existing instance.
"""

import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from contextlib import ExitStack
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
binary = Path(os.environ.get("CARGO_TARGET_DIR", ROOT / "target")) / "release/server"
if not binary.is_absolute():
    binary = ROOT / binary
assert binary.is_file() and (ROOT / "web/dist/index.html").is_file(), (
    "run npm run build first"
)

with (
    tempfile.TemporaryDirectory(prefix="vus-water-hud-", dir="/tmp") as folder,
    ExitStack() as stack,
):
    scratch = Path(folder)
    db = scratch / "pg"
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    assert 32768 <= port <= 65535 and not db.exists()
    address = f"127.0.0.1:{port}"
    url = "http://" + address
    env = {
        k: v for k, v in os.environ.items() if not k.startswith(("GAME_", "DATABASE_"))
    }
    env.update(
        GAME_ENV="local", GAME_PG_SOCKET=str(db), GAME_ADDR=address, GAME_URL=url
    )
    stack.callback(
        subprocess.run,
        ["scripts/local-postgres.sh", "stop"],
        cwd=ROOT,
        env=env,
        check=True,
    )
    subprocess.run(
        ["scripts/local-postgres.sh", "start"], cwd=ROOT, env=env, check=True
    )
    subprocess.run(
        [
            "node",
            "scripts/cargo.mjs",
            "test",
            "--locked",
            "-p",
            "dev-admin",
            "postgres_account_isolation",
            "--",
            "--ignored",
        ],
        cwd=ROOT,
        env=env,
        check=True,
    )
    log = scratch / "local.log"
    with log.open("w") as stream:
        server = subprocess.Popen(
            [str(binary)], cwd=ROOT, env=env, stdout=stream, stderr=subprocess.STDOUT
        )
    try:
        for _ in range(100):
            if server.poll() is not None:
                raise RuntimeError("unable to start isolated local server")
            if (
                db.exists()
                and f"Thế giới nước vô tận của Vũ local {url}" in log.read_text()
            ):
                break
            time.sleep(0.1)
        else:
            raise RuntimeError("local server did not prove its startup role/address")
        assert (
            subprocess.check_output(
                [
                    "psql",
                    "-XqAt",
                    "-h",
                    str(db),
                    "-d",
                    "vuswaterworld-local",
                    "-c",
                    "select name,(select count(*) from accounts) from environment",
                ],
                text=True,
            ).strip()
            == "local|0"
        )
        # Verify process owns listener as well as startup banner/identity before browser writes.
        listeners = subprocess.check_output(["ss", "-lnpt"]).decode().splitlines()
        assert any(
            address in line and f"pid={server.pid}," in line for line in listeners
        )
        assert (
            urllib.request.urlopen(url, timeout=2).read()
            == (ROOT / "web/dist/index.html").read_bytes()
        )
        env["GAME_LOCAL_PROCESS"] = str(server.pid)
        subprocess.run(
            [sys.executable, {
                ("--production",): "tests/production.py",
                ("--review",): "tests/review.py",
                ("--scoop",): "tests/scoop.py",
                ("--housing",): "tests/housing.py",
                ("--castaway",): "tests/castaway.py",
                ("--expansion",): "tests/expansion.py",
                ("--refit",): "tests/refit.py",
                ("--reserves",): "tests/reserves.py",
            }.get(tuple(sys.argv[1:]), "tests/smoke.py")], cwd=ROOT, env=env, check=True
        )
    finally:
        server.terminate()
        server.wait(timeout=12)
