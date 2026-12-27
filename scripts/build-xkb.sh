#!/usr/bin/env bash
# Build the exact upstream data and compiler used by CI. No runtime dependency.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD/.xkb-build"
prefix="$root/install"
mkdir -p "$root"
data_version=2.49
data_sha=2ec770a0085bf776de749e185ca40e50213fb21f
data_tag_object=fbf67ffce5c53cd01d21671c3b02ad389435dc68
lib_sha=d1442aaa6b635551182e83c3b55037f4c118c962

git init -q "$root/data"
git -C "$root/data" fetch --depth=1 \
  https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config.git "$data_sha"
git -C "$root/data" checkout --detach FETCH_HEAD
test "$(git -C "$root/data" rev-parse HEAD)" = "$data_sha"
test "$(git -C "$root/data" cat-file -t "$data_sha")" = commit
test "$(git -C "$root/data" rev-parse "$data_sha^{commit}")" = "$data_sha"
# Confirm the pinned commit is the peeled target of the reviewed 2.49 tag object.
git -C "$root/data" fetch --depth=1 \
  https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config.git "$data_tag_object"
test "$(git -C "$root/data" rev-parse "$data_tag_object^{commit}")" = "$data_sha"
meson setup "$root/data-build" "$root/data" --prefix="$prefix" --libdir=lib
meson compile -C "$root/data-build"
meson install -C "$root/data-build"
config_file=$(find "$prefix/share" -name evdev.xml -print -quit)
test -n "$config_file"
config_root=$(dirname "$(dirname "$config_file")")

git init -q "$root/lib"
git -C "$root/lib" fetch --depth=1 https://github.com/xkbcommon/libxkbcommon.git "$lib_sha"
git -C "$root/lib" checkout --detach FETCH_HEAD
test "$(git -C "$root/lib" rev-parse HEAD)" = "$lib_sha"
meson setup "$root/lib-build" "$root/lib" --prefix="$prefix" --libdir=lib \
  -Dxkb-config-root="$config_root" -Denable-x11=false -Denable-wayland=false \
  -Denable-tools=false -Denable-xkbregistry=false -Denable-docs=false
meson compile -C "$root/lib-build"
meson install -C "$root/lib-build"
test -f "$prefix/lib/libxkbcommon.so.0"
test -f "$root/data/COPYING"
printf 'XKB_CONFIG_ROOT=%s\nTRANSCODE_XKB_LIBRARY=%s\nTRANSCODE_XKB_LICENSE=%s\n' \
  "$config_root" "$prefix/lib/libxkbcommon.so.0" "$root/data/COPYING" > "$root/env"
