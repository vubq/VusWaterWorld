#!/bin/bash
# Interactive only. Keep the authentication URL on this machine.
set -euo pipefail
exec sudo tailscale --socket=/run/vuswaterworld-production-tailscale/tailscaled.sock up \
    --hostname=vuswaterworld --accept-dns=false --timeout=10m
