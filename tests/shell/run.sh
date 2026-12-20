#!/usr/bin/env bash
set -euo pipefail
[[ $(id -u) == 1000 ]]
version=$(gnome-shell --version)
printf '%s\n' "$version"
[[ "$version" =~ ^GNOME\ Shell\ 51([.]|$) ]]
log=$(mktemp)
trap 'rm -f "$log"' EXIT
timeout --kill-after=10s 90s dbus-run-session -- gnome-shell-test-tool --headless --disable-animations --extension /input/transcode-appsearch.shell-extension.zip /test/smoke.js 2>&1 | tee "$log"
grep -Fxq TRANSCODE_SHELL_SMOKE_OK "$log"
