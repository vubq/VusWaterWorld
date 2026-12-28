#!/bin/bash
set -euo pipefail
if [[ $# == 0 || $1 == --help ]]; then
    echo 'DEV only. See docs/dev-admin.md. Commands: show, give, set, take, unlock, person, time, snapshot, preview-stage, stage.'
    exit 0
fi
if [[ -t 0 ]]; then
    read -rp 'Số tài khoản DEV: ' save
    echo
else
    read -r save
fi
[[ "$save" =~ ^[1-9][0-9]*$ ]] || { echo 'Invalid account number' >&2; exit 1; }
sudo systemctl is-active --quiet vuswaterworld-dev.service
# Use the same DynamicUser and private state directory as DEV.
printf '%s\n' "$save" | sudo systemd-run --wait --pipe --collect --quiet \
    -p DynamicUser=yes -p User=vuswaterworld-dev -p StateDirectory=vuswaterworld-dev \
    -p StateDirectoryMode=0700 -p UMask=0077 -p PrivateNetwork=yes -p ProtectHome=yes \
    /opt/vuswaterworld-dev/current/dev-admin "$@"
