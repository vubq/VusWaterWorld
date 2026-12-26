#!/usr/bin/python3
"""Owner-only console. No API, plaintext credentials in arguments, files or logs."""

import argparse
import hashlib
import secrets
import subprocess
import sys


def run(query):
    return subprocess.run(
        [
            "sudo",
            "-u",
            "postgres",
            "psql",
            "-XqAt",
            "-v",
            "ON_ERROR_STOP=1",
            "-d",
            "vuswaterworld-dev",
        ],
        input=query,
        text=True,
        check=True,
        stdout=subprocess.PIPE,
    ).stdout.strip()


parser = argparse.ArgumentParser()
parser.add_argument("command", choices=["create", "list", "rotate", "disable"])
parser.add_argument("account", nargs="?", type=int)
args = parser.parse_args()
if run("SELECT name FROM environment WHERE singleton") != "dev":
    sys.exit("Wrong environment")
if args.command == "list":
    print("ID | Đã khóa | Phiên bản | Lần lưu cuối")
    print(
        run(
            "SELECT a.id,disabled_at IS NOT NULL,revision,updated_at FROM accounts a LEFT JOIN saves s ON a.id=s.account_id ORDER BY a.id"
        )
    )
    sys.exit()
if args.command == "create":
    if args.account is not None:
        parser.error("create takes no account number")
elif not args.account or args.account < 1:
    parser.error("expected account number")
if not sys.stdout.isatty():
    sys.exit("Use a private interactive terminal")
if args.command == "disable":
    query = f"UPDATE accounts SET disabled_at=now() WHERE id={args.account}"
else:
    raw = secrets.token_bytes(16)
    digest = hashlib.sha256(raw).hexdigest()
    value = f"decode('{digest}','hex')"
    query = (
        f"INSERT INTO accounts(code_hash) VALUES({value})"
        if args.command == "create"
        else f"UPDATE accounts SET code_hash={value},disabled_at=NULL WHERE id={args.account}"
    )
revoke = (
    ""
    if args.command == "create"
    else f"DELETE FROM sessions WHERE account_id={args.account};"
)
account = run(f"BEGIN; {query} RETURNING id; {revoke} COMMIT;")
if not account:
    sys.exit("Unknown DEV account")
print("Tài khoản DEV #" + account)
if args.command != "disable":
    print("Chỉ hiện một lần. Gửi riêng cho người chơi.")
    print(raw.hex("-", 4).upper())
