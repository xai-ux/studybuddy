#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

test -f .env.local || test -f .env || { echo "Copy .env.example to .env.local first"; exit 1; }
echo "Environment file found"
