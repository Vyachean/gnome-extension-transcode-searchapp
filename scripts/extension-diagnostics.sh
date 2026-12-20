#!/usr/bin/env bash
# Read-only diagnostics, adapted from UUPD's extension-status and extension-logs.
set -euo pipefail
uuid=transcode-appsearch@vyachean.github.io
if command -v gnome-shell >/dev/null; then gnome-shell --version; else echo 'gnome-shell unavailable'; fi
if command -v gnome-extensions >/dev/null; then
  gnome-extensions info "$uuid" || echo 'Extension status unavailable in this session.'
else
  echo 'gnome-extensions unavailable'
fi
if command -v journalctl >/dev/null; then
  log=$(mktemp)
  trap 'rm -f "$log"' EXIT
  if journalctl --user --no-pager --since '2 hours ago' _COMM=gnome-shell > "$log" 2>/dev/null; then
    grep -i -F -e "$uuid" -e transcode-appsearch "$log" || echo 'No matching recent Shell log lines.'
  else
    echo 'User journal unavailable.'
  fi
else
  echo 'journalctl unavailable'
fi
