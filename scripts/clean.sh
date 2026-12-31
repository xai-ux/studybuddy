#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf .next build
find . -name __pycache__ -prune -exec rm -rf {} +
