#!/usr/bin/env bash
# Build the exact upstream data and compiler used by CI. No runtime dependency.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD/.xkb-build"
prefix="$root/install"
mkdir -p "$root"
data_version=2.49
data_archive="$root/xkeyboard-config.tar.bz2"
data_sha=dea89e6bd28e227a69a73bc950f8104ffc4257bbb86709b176973d7acc4a263d
lib_sha=d1442aaa6b635551182e83c3b55037f4c118c962

curl --fail --location --retry 3 --output "$data_archive" \
  "https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config/-/archive/xkeyboard-config-$data_version/xkeyboard-config-xkeyboard-config-$data_version.tar.bz2"
printf '%s  %s\n' "$data_sha" "$data_archive" | sha256sum -c -
mkdir -p "$root/data"
tar -xjf "$data_archive" --strip-components=1 -C "$root/data"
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
