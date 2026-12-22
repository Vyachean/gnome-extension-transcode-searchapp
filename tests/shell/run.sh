#!/usr/bin/env bash
set -euo pipefail
[[ $(id -u) == 1000 ]]
version=$(gnome-shell --version)
printf '%s\n' "$version"
[[ "$version" =~ ^GNOME\ Shell\ 51([.]|$) ]]
log=$(mktemp)
trap 'rm -f "$log"' EXIT
timeout --kill-after=10s 180s dbus-run-session -- gnome-shell-test-tool --headless --disable-animations --extension /input/candidate.zip /test/smoke.js 2>&1 | tee "$log"
for marker in TRANSCODE_CASE\ native-overview TRANSCODE_CASE\ native-ordering TRANSCODE_CASE\ russian-layout TRANSCODE_CASE\ ukrainian-layout TRANSCODE_CASE\ variant TRANSCODE_CASE\ typo-and-layout TRANSCODE_CASE\ source-change TRANSCODE_CASE\ preference-toggle TRANSCODE_CASE\ rapid-input TRANSCODE_CASE\ enabled-state TRANSCODE_CASE\ policy-filter TRANSCODE_CASE\ lifecycle TRANSCODE_TIMING TRANSCODE_SHELL_ACCEPTANCE_OK; do
    grep -Fq "$marker" "$log"
done
if grep -E 'Extension .* error|JS ERROR|TRANSCODE_ACCEPTANCE_FAILURE|Additional application search failed|Unable to refresh keyboard layouts|Search cleanup failed' "$log"; then
    echo 'Relevant GNOME Shell or extension error detected.' >&2
    exit 1
fi
