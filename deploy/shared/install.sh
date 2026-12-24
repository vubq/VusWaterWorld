#!/bin/bash
# Install units on this host. Publish only after an authenticated node and working backend exist.
set -euo pipefail
cd "$(dirname "$0")/.."
case ${1:-} in dev|production) role=$1 ;; *) exit 2 ;; esac
unit=vuswaterworld-$role
sudo install -d -m755 "/opt/$unit"
sudo install -m755 shared/check-node "/opt/$unit/check-node"
sudo install -m644 "$role"/"$unit"*.service "$role"/"$unit"*.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now "$unit-tailscale.service"
sudo systemctl enable "$unit.service" "$unit-serve.timer"
