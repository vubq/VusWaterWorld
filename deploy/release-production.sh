#!/bin/bash
set -euo pipefail
exec "$(dirname "$0")/shared/release.sh" production
