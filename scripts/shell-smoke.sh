#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
command -v docker >/dev/null || { echo 'Docker is required for the isolated GNOME 51 smoke test.' >&2; exit 1; }
test -f dist/transcode-appsearch.shell-extension.zip || { echo 'Run bash scripts/package.sh first.' >&2; exit 1; }
docker build -t transcode-shell-test tests/shell
docker run --rm --network none -v "$PWD/dist:/input:ro" -v "$PWD/tests/shell:/test:ro" transcode-shell-test
