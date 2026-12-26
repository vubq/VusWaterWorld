#!/usr/bin/python3
"""Take a consistent SQLite snapshot, including committed WAL frames."""
import argparse
import os
from pathlib import Path
import sqlite3
from datetime import datetime

parser = argparse.ArgumentParser()
parser.add_argument('role', choices=('dev', 'production'))
args = parser.parse_args()
role = args.role
if (Path("/opt") / f"vuswaterworld-{role}" / "postgres-enabled").exists():
    raise SystemExit("SQLite retired. Use postgres.py backup " + role)
state = Path('/var/lib') / f'vuswaterworld-{role}'
source = state / f'{role}.sqlite'
if role == 'dev' and not source.exists():
    source = state / 'world.sqlite'
if not source.is_file():
    raise SystemExit('Database missing')
os.umask(0o077)
directory = Path('/var/backups') / f'vuswaterworld-{role}'
directory.mkdir(exist_ok=True)
target = directory / datetime.now().strftime('%Y%m%d-%H%M%S-%f.sqlite')
src = sqlite3.connect(source.as_uri() + '?mode=ro', uri=True)
dst = sqlite3.connect(target)
src.backup(dst)
if dst.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
    raise SystemExit('Backup failed integrity check')
dst.close()
src.close()
print(target)
