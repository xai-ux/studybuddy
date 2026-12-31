#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

python3 -m unittest discover tests_py
mkdir -p build
g++ -std=c++17 -Wall native/test.cpp -o build/test
./build/test
