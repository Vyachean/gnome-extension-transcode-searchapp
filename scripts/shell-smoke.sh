#!/usr/bin/env bash
set -euo pipefail
repo_root=$(cd "$(dirname "$0")/.." && pwd)
archive=${1:-$repo_root/dist/transcode-appsearch.shell-extension.zip}
test -f "$archive" || { echo "Archive not found: $archive" >&2; exit 1; }
archive=$(realpath "$archive")
cd "$repo_root"
command -v docker >/dev/null || { echo 'Docker is required for the isolated GNOME 51 smoke test.' >&2; exit 1; }
expected=${EXPECTED_SHA256:-}
if [[ -n $expected ]]; then
  [[ $expected =~ ^[a-f0-9]{64}$ ]]
  printf '%s  %s\n' "$expected" "$archive" | sha256sum -c -
fi
docker build -t transcode-shell-test tests/shell
docker run --rm --network none -v "$archive:/input/candidate.zip:ro" -v "$PWD/tests/shell:/test:ro" transcode-shell-test
