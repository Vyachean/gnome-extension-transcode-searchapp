#!/usr/bin/env bash
set -euo pipefail
[[ $(id -u) == 1000 ]]
version=$(gnome-shell --version)
printf '%s\n' "$version"
[[ "$version" =~ ^GNOME\ Shell\ 51([.]|$) ]]
log=$(mktemp)
trap 'rm -f "$log"' EXIT
timeout --kill-after=10s 180s dbus-run-session -- gnome-shell-test-tool --headless --disable-animations --extension /input/candidate.zip /test/smoke.js 2>&1 | tee "$log"
for marker in \
    'TRANSCODE_CASE native-overview OK' 'TRANSCODE_CASE native-ordering OK' \
    'TRANSCODE_CASE russian-layout OK' 'TRANSCODE_CASE ukrainian-layout OK' \
    'TRANSCODE_CASE variant OK' 'TRANSCODE_CASE typo-and-layout OK' \
    'TRANSCODE_CASE source-change OK' 'TRANSCODE_CASE preference-toggle OK' \
    'TRANSCODE_CASE rapid-input OK' 'TRANSCODE_CASE enabled-state OK' \
    'TRANSCODE_CASE policy-filter OK' 'TRANSCODE_CASE lifecycle OK' \
    'TRANSCODE_SHELL_SMOKE_OK' 'TRANSCODE_SHELL_ACCEPTANCE_OK'; do
    grep -Fxq "$marker" "$log"
done
grep -Eq '^TRANSCODE_TIMING count=12 enabled_median_ms=[0-9]+\.[0-9]{2} enabled_p95_ms=[0-9]+\.[0-9]{2} native_median_ms=[0-9]+\.[0-9]{2} native_p95_ms=[0-9]+\.[0-9]{2}$' "$log"
if grep -E 'Extension .* error|JS ERROR|TRANSCODE_ACCEPTANCE_FAILURE|Additional application search failed|Unable to refresh keyboard layouts|Search cleanup failed' "$log"; then
    echo 'Relevant GNOME Shell or extension error detected.' >&2
    exit 1
fi
printf '%s\n' 'TRANSCODE_SHELL_SMOKE_OK'
