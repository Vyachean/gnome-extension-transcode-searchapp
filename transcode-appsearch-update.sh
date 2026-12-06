#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-only
# Adapted from Vyachean/uupd-indicator (GPL-3.0-only), revision 99e019f880a55054d825e8c2973b453bba196964.
# Modified for Layout-aware App Search on 2026-12-06. Standalone tool; not part of the GPL-2.0 extension.
# Inspect this script before running it. No sudo, interpreters other than Bash,
# binary updater, remote code execution or modifications to the operating system.
set -euo pipefail
umask 077
export LC_ALL=C

repo=Vyachean/gnome-extension-transcode-searchapp
uuid=transcode-appsearch@vyachean.github.io
legacy=transcode-appsearch@k.kubusha@gmail.com
fuzzy=gnome-fuzzy-app-search@gnome-shell-extensions.Czarlie.gitlab.com
asset="transcode-appsearch.shell-extension.zip"
schema=org.gnome.shell.extensions.transcode-appsearch
schema_file="schemas/$schema.gschema.xml"
limit=16777216
die() { printf 'transcode-appsearch: %s\n' "$*" >&2; exit 1; }
usage() { echo "Usage: bash $0 {install|check|update|rollback|uninstall|recover} [--zip FILE --sha256 HASH] [--reinstall] [--tag vX.Y.Z]"; }
[[ $# -gt 0 ]] || { usage; exit 1; }
action=$1; shift
case "$action" in -h|--help) usage; exit 0;; install|check|update|rollback|uninstall|recover) ;; *) die "Unknown action";; esac
local_zip='' expected='' requested_tag='' reinstall=0
while (($#)); do
  if [[ "$1" == --reinstall ]]; then reinstall=1; shift; continue; fi
  [[ $# -ge 2 ]] || die "Missing option value"
  case "$1" in --zip) local_zip=$2;; --sha256) expected=$2;; --tag) requested_tag=$2;; *) die "Unknown option: $1";; esac
  shift 2
done
if [[ -n "$local_zip" || -n "$expected" ]]; then
  [[ -n "$local_zip" && "$expected" =~ ^[[:xdigit:]]{64}$ && "$action" =~ ^(install|update)$ ]] || die "Use --zip and --sha256 together for install/update"
fi
if [[ -n "$requested_tag" ]]; then
  [[ "$requested_tag" =~ ^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ && -z "$local_zip" && "$action" =~ ^(install|update|check)$ ]] || die "Use --tag vX.Y.Z only with online install/update/check"
fi
if ((reinstall)); then [[ "$action" =~ ^(install|update)$ ]] || die "--reinstall is only for install/update"; fi
for tool in jq flock gnome-extensions gnome-shell sha256sum; do
  command -v "$tool" >/dev/null || die "Required command missing: $tool"
done
[[ $EUID != 0 ]] || die "Run as your desktop user, not root"
data_home="${XDG_DATA_HOME:-$HOME/.local/share}"
[[ "$data_home" == /* ]] || data_home="$HOME/.local/share"
root="$data_home/transcode-appsearch"
target="$data_home/gnome-shell/extensions/$uuid"
backup="$root/previous"
mkdir -p -- "$root"
exec 9>"$root/lock"
flock -n 9 || die "Another installer is running"
# The old installation and backup are copied before any mutation. A pending
# marker survives an interrupted process; recovery never consumes the snapshots.
# A fingerprint records presence and file contents, without evaluating file names
# or trusting a checksum file to choose paths. Refuse special files in snapshots.
tree_fingerprint() {
  local tree=$1 special digest_line
  [[ ! -L "$tree" ]] || return 1
  if [[ ! -e "$tree" ]]; then
    printf 'absent\n'
    return
  fi
  [[ -d "$tree" ]] || return 1
  special=$(find "$tree" ! -type d ! -type f -print -quit) || return 1
  [[ -z "$special" ]] || return 1
  digest_line=$(cd -- "$tree" && find . -type f -print0 | sort -z | xargs -0 -r sha256sum -- | sha256sum) || return 1
  printf 'present:%s\n' "${digest_line%% *}"
}
restore_tree() {
  local source=$1 dest=$2 work=$3 expected_fingerprint=$4
  [[ ! -L "$dest" && ! -L "$source" ]] || return 1
  rm -rf -- "$work" || return 1
  if [[ -d "$source" ]]; then
    cp -a -- "$source" "$work" || return 1
  fi
  [[ "$(tree_fingerprint "$work")" == "$expected_fingerprint" ]] || return 1
  rm -rf -- "$dest" || return 1
  if [[ -d "$work" ]]; then mv -T -- "$work" "$dest" || return 1; fi
}
recover_transaction() {
  local tx=$1 enabled_now original_enabled old_fingerprint prior_fingerprint
  local -a plan
  [[ -d "$tx" && ! -L "$tx" && -f "$tx/pending" && ! -L "$tx/pending" ]] || return 1
  mapfile -t plan < "$tx/pending" || return 1
  [[ ${#plan[@]} == 3 ]] || return 1
  original_enabled=${plan[0]}
  old_fingerprint=${plan[1]}
  prior_fingerprint=${plan[2]}
  [[ "$original_enabled" == 0 || "$original_enabled" == 1 ]] || return 1
  # Check both snapshots before disabling the extension or changing either tree.
  [[ "$(tree_fingerprint "$tx/old")" == "$old_fingerprint" && "$(tree_fingerprint "$tx/prior")" == "$prior_fingerprint" ]] || {
    echo "Recovery snapshots are missing or damaged; refusing to change files" >&2
    return 1
  }
  enabled_now=$(gnome-extensions list --enabled) || return 1
  if [[ "$original_enabled" == 1 ]] && { grep -Fxq "$legacy" <<<"$enabled_now" || grep -Fxq "$fuzzy" <<<"$enabled_now"; }; then
    printf 'Disable conflicting extensions %s and %s and log out/in before recovery\n' "$legacy" "$fuzzy" >&2
    return 1
  fi
  if grep -Fxq "$uuid" <<<"$enabled_now"; then
    gnome-extensions disable "$uuid" || return 1
  fi
  mkdir -p -- "$(dirname "$target")" || return 1
  restore_tree "$tx/old" "$target" "$tx/restore-target" "$old_fingerprint" || return 1
  restore_tree "$tx/prior" "$backup" "$tx/restore-backup" "$prior_fingerprint" || return 1
  if [[ "$original_enabled" == 1 ]]; then
    gnome-extensions enable "$uuid" || return 1
  fi
  mv -T -- "$tx/pending" "$tx/recovered" || return 1
  rm -rf -- "$tx"
}
pending=()
for dir in "$root"/transaction.*; do
  if [[ -f "$dir/pending" ]]; then pending+=("$dir"); fi
done
if ((${#pending[@]})); then
  ((${#pending[@]} == 1)) || die "Multiple interrupted transactions; inspect $root manually"
  [[ "$action" == recover ]] || die "Interrupted installation. Run bash $0 recover before retrying"
  recover_transaction "${pending[0]}" || die "Recovery failed; snapshots preserved in ${pending[0]}"
  echo "Previous installation restored. Log out and back in."
  exit 0
fi
if [[ "$action" == recover ]]; then echo "No interrupted installation"; exit 0; fi
tmp=$(mktemp -d "$root/transaction.XXXXXXXX")
cleanup() {
  if [[ -f "$tmp/pending" ]]; then
    printf 'Interrupted transaction preserved at %s\n' "$tmp" >&2
  else
    rm -rf -- "$tmp"
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

meta_ok() {
  jq -e --arg uuid "$uuid" '
    .uuid == $uuid and ((has("settings-schema") | not) or .["settings-schema"] == "org.gnome.shell.extensions.transcode-appsearch")
    and (.["version-name"] | type == "string" and test("^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)$"))
    and (.["shell-version"] | type == "array" and length > 0
         and all(.[]; type == "string" and test("^[0-9]+$"))
         and length == (unique | length))
  ' "$1" >/dev/null
}
installed_version() {
  [[ ! -L "$1" ]] || die "Refusing to replace symlink: $1"
  if [[ -e "$1" ]]; then
    if [[ ! -d "$1" ]] || ! meta_ok "$1/metadata.json"; then
      die "Invalid installed metadata: $1"
    fi
    jq -r '.["version-name"]' "$1/metadata.json"
  else
    printf '\n'
  fi
}
shell_version=$(gnome-shell --version)
[[ "$shell_version" =~ ^GNOME[[:space:]]Shell[[:space:]]([0-9]+)([.]|[[:space:]]|$) ]] || die "Unknown GNOME Shell version"
shell_version="${BASH_REMATCH[1]}"
compatible() { jq -e --arg shell "$shell_version" '.["shell-version"] | index($shell) != null' "$1" >/dev/null || die "GNOME Shell $shell_version is unsupported"; }
current=$(installed_version "$target") || exit 1
# Canonical three-component numeric versions; no prerelease suffixes.
newer() { [[ "$1" != "$2" && $(printf '%s\n' "$1" "$2" | sort -V | tail -n 1) == "$1" ]]; }

active_state() {
  active=$(gnome-extensions list --enabled) || die "Cannot read GNOME session"
  was_enabled=0
  if grep -Fxq "$uuid" <<<"$active"; then was_enabled=1; fi
}
if [[ "$action" == uninstall ]]; then
  if [[ -n "$current" ]]; then
    active_state
    if ((was_enabled)); then gnome-extensions disable "$uuid"; fi
    rm -rf -- "$target"
  fi
  echo "Uninstalled. Settings and backup retained."
  exit 0
fi
if [[ "$action" != check ]]; then
  active_state
  ! grep -Fxq "$legacy" <<<"$active" || die "Disable $legacy and log out/in first"
  ! grep -Fxq "$fuzzy" <<<"$active" || die "Disable $fuzzy and log out/in first"
  [[ -n "$current" || "$was_enabled" == 0 ]] || die "An enabled system copy exists"
fi

# Only allow HTTPS on GitHub and its release-asset hosts. Follow redirects
# explicitly, without executing anything returned by the server.
fetch() {
  local url=$1 dest=$2 max=$3 response code redirect n
  for n in {1..5}; do
    [[ "$url" =~ ^https://(api\.github\.com|github\.com|release-assets\.githubusercontent\.com|objects\.githubusercontent\.com)/ ]] || die "Unexpected download origin"
    response=$(curl -q --silent --show-error --proto '=https' --connect-timeout 10 --max-time 30 --max-filesize "$max" -o "$dest" -w '%{http_code}\n%{redirect_url}' -- "$url") || die "Download failed"
    [[ $(wc -c <"$dest") -le $max ]] || die "Download too large"
    code="${response%%$'\n'*}"
    redirect="${response#*$'\n'}"
    case "$code" in
      200) return;;
      301|302|303|307|308)
        ((n < 5)) || die "Too many redirects"
        url=$redirect;;
      *) die "HTTP $code";;
    esac
  done
  die "Too many redirects"
}

if [[ "$action" != rollback ]]; then
  if [[ "$action" == update ]]; then [[ -n "$current" ]] || die "Not installed; use install"; fi
  if [[ -z "$local_zip" ]]; then
    command -v curl >/dev/null || die "curl is required for online operations"
    if [[ -n "$requested_tag" ]]; then
      fetch "https://api.github.com/repos/$repo/releases/tags/$requested_tag" "$tmp/latest.json" 1048576
      tag=$(jq -er --arg tag "$requested_tag" 'select(.draft == false and .tag_name == $tag and (.prerelease | type == "boolean")) | .tag_name' "$tmp/latest.json") || die "No published release for requested tag"
      if jq -e .prerelease "$tmp/latest.json" >/dev/null; then echo "Selected prerelease: $tag"; fi
    else
      fetch "https://api.github.com/repos/$repo/releases/latest" "$tmp/latest.json" 1048576
      tag=$(jq -er 'select(.draft == false and .prerelease == false) | .tag_name | select(test("^v(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)$"))' "$tmp/latest.json") || die "No stable release; use --tag vX.Y.Z for an explicit test release"
    fi
    base="https://github.com/$repo/releases/download/$tag"
    for name in release.json "$asset"; do
      jq -e --arg name "$name" --arg url "$base/$name" '
        [.assets[] | select(.name == $name)] | length == 1 and
        (.[0].browser_download_url == $url or .[0].browser_download_url == ($url | gsub("@"; "%40")))
      ' "$tmp/latest.json" >/dev/null || die "Missing or unexpected release asset: $name"
    done
    fetch "$base/release.json" "$tmp/manifest.json" 65536
    meta_ok "$tmp/manifest.json" || die "Invalid release metadata"
    jq -e --arg repo "$repo" --arg tag "$tag" --arg asset "$asset" '
      .repository == $repo and .tag == $tag and .asset == $asset
      and ("v" + .["version-name"]) == $tag
      and (.commit | test("^[a-f0-9]{40}$")) and (.sha256 | test("^[a-f0-9]{64}$"))
    ' "$tmp/manifest.json" >/dev/null || die "Invalid release manifest"
    compatible "$tmp/manifest.json"
    version=$(jq -r '.["version-name"]' "$tmp/manifest.json")
    if [[ "$action" == check ]]; then
      echo "Installed: ${current:-none}; selected: $version"
      if [[ -z "$current" ]] || newer "$version" "$current"; then echo "Update available"; else echo "No newer release"; fi
      exit 0
    fi
    if [[ -n "$current" ]] && newer "$current" "$version"; then die "Downgrade refused; use rollback"; fi
    if [[ "$version" == "$current" && "$reinstall" == 0 ]]; then echo "Already installed"; exit 0; fi
    expected=$(jq -r .sha256 "$tmp/manifest.json")
    fetch "$base/$asset" "$tmp/archive.zip" "$limit"
  else
    [[ -f "$local_zip" && $(wc -c <"$local_zip") -le $limit ]] || die "Missing or oversized local archive"
    cp -- "$local_zip" "$tmp/archive.zip"
  fi
  for tool in sha256sum unzip; do
    command -v "$tool" >/dev/null || die "Required command missing: $tool"
  done
  archive="$tmp/archive.zip"
  hash=$(sha256sum "$archive")
  [[ "${hash%% *}" == "${expected,,}" ]] || die "SHA-256 mismatch"
  staged="$tmp/new"
  mkdir -p "$staged"
  unzip -Z1 "$archive" >"$tmp/names" || die "Invalid ZIP"
  [[ $(wc -l <"$tmp/names") -le 128 ]] || die "Too many ZIP entries"
  [[ -z $(sort "$tmp/names" | uniq -d) ]] || die "Duplicate ZIP entries"
  # Extract only explicitly whitelisted files, by streaming their contents
  # into regular files we create ourselves; never extract paths or symlinks.
  total=0
  while IFS= read -r name; do
    case "$name" in
      metadata.json|LICENSE|AUTHORS.md|XKB-COPYRIGHT|"$schema_file") ;;
      schemas/gschemas.compiled) continue;;
      *) [[ ( "$name" =~ ^[A-Za-z0-9_.-]+\.js$ && "$name" != .* ) || "$name" =~ ^locale/[a-zA-Z_@-]+/LC_MESSAGES/transcode-appsearch\.mo$ ]] || die "Unexpected archive member: $name";;
    esac
    mkdir -p -- "$(dirname "$staged/$name")"
    (ulimit -f 16384; unzip -p "$archive" "$name" >"$staged/$name") || die "Cannot extract $name"
    total=$((total + $(wc -c <"$staged/$name")))
    ((total <= limit)) || die "Uncompressed ZIP too large"
  done <"$tmp/names"
  for name in metadata.json extension.js LICENSE AUTHORS.md XKB-COPYRIGHT; do
    [[ -f "$staged/$name" ]] || die "Missing archive member: $name"
  done
  # Check relative module references in the compiler-emitted JS, without
  # tying the updater to a particular internal module inventory. The build
  # also validates the complete archive before publication.
  staged_real=$(realpath -m -- "$staged")
  while IFS= read -r -d '' module; do
    imports=$(sed -nE "s/.*[[:space:]]from[[:space:]]*['\"](\\.\\.?\/[^'\"]+)['\"].*/\\1/p; s/^[[:space:]]*import[[:space:]]*['\"](\\.\\.?\/[^'\"]+)['\"].*/\\1/p" "$module")
    while IFS= read -r imported; do
      [[ -n "$imported" ]] || continue
      resolved=$(realpath -m -- "$(dirname "$module")/$imported")
      [[ "$resolved" == "$staged_real/"* && -f "$resolved" ]] || die "Missing or unsafe local import: $imported"
    done <<<"$imports"
  done < <(find "$staged" -type f -name '*.js' -print0)
  meta_ok "$staged/metadata.json" || die "Invalid archive metadata"
  compatible "$staged/metadata.json"
  grep -Fq 'GNU GENERAL PUBLIC LICENSE' "$staged/LICENSE" || die "Missing GPL license"
  version=$(jq -r '.["version-name"]' "$staged/metadata.json")
  if [[ -f "$tmp/manifest.json" ]]; then
    fields='{uuid,"version-name","shell-version","settings-schema"}'
    [[ $(jq -cS "$fields" "$staged/metadata.json") == "$(jq -cS "$fields" "$tmp/manifest.json")" ]] || die "Manifest and archive disagree"
  fi
  if [[ -n "$current" ]] && newer "$current" "$version"; then die "Downgrade refused; use rollback"; fi
  if [[ "$version" == "$current" && "$reinstall" == 0 ]]; then echo "Already installed"; exit 0; fi
else
  [[ -n "$current" ]] || die "Not installed"
  previous=$(installed_version "$backup") || exit 1
  [[ -n "$previous" ]] || die "No previous version"
  compatible "$backup/metadata.json"
  staged="$tmp/new"
  cp -a -- "$backup" "$staged"
fi

# Validate the staged schema for both updates and rollback before touching GNOME.
if jq -e 'has("settings-schema")' "$staged/metadata.json" >/dev/null; then
  [[ -f "$staged/$schema_file" && -f "$staged/prefs.js" ]] || die "Missing preferences or schema"
  for tool in glib-compile-schemas gsettings; do
    command -v "$tool" >/dev/null || die "Required command missing: $tool"
  done
  glib-compile-schemas --strict "$staged/schemas" || die "Invalid schema"
  (
    # Use only the staged schema, with an isolated writable backend.
    export GSETTINGS_BACKEND=keyfile
    export XDG_CONFIG_HOME="$tmp/schema-probe" XDG_DATA_HOME="$tmp/schema-probe" XDG_DATA_DIRS="$tmp/schema-probe"
    for key in layout-search typo-search; do
      [[ "$(gsettings --schemadir "$staged/schemas" range "$schema" "$key")" == 'type b' ]] || die "Invalid schema key: $key"
      [[ "$(gsettings --schemadir "$staged/schemas" get "$schema" "$key")" == true ]] || die "Invalid schema default: $key"
      gsettings --schemadir "$staged/schemas" set "$schema" "$key" false || die "Cannot write schema key: $key"
    done
    grep -Fxq '[org/gnome/shell/extensions/transcode-appsearch]' "$XDG_CONFIG_HOME/glib-2.0/settings/keyfile" || die "Invalid schema path"
  )
elif [[ -f "$staged/prefs.js" ]]; then
  die "Preferences require schema metadata"
fi

# All installation/rollback moves stay on one filesystem. Keep independent
# snapshots of both previous trees until the transaction is committed.
[[ ! -L "$backup" ]] || die "Unsafe backup path"
mkdir -p -- "$(dirname "$target")"
[[ "$(stat -c %d "$root")" == "$(stat -c %d "$(dirname "$target")")" ]] || die "Installation and state directories must be on the same filesystem"
if [[ -n "$current" ]]; then cp -a -- "$target" "$tmp/old"; fi
if [[ -e "$backup" ]]; then
  [[ -d "$backup" ]] || die "Invalid backup directory"
  cp -a -- "$backup" "$tmp/prior"
fi
old_fingerprint=$(tree_fingerprint "$target") || die "Cannot verify current files"
prior_fingerprint=$(tree_fingerprint "$backup") || die "Cannot verify previous backup"
[[ "$(tree_fingerprint "$tmp/old")" == "$old_fingerprint" && "$(tree_fingerprint "$tmp/prior")" == "$prior_fingerprint" ]] || die "Snapshot verification failed"
printf '%s\n' "$was_enabled" "$old_fingerprint" "$prior_fingerprint" > "$tmp/plan"
mv -T -- "$tmp/plan" "$tmp/pending"
recover() {
  local result=$?
  trap - EXIT
  if ((result)) && [[ -f "$tmp/pending" ]]; then
    recover_transaction "$tmp" || printf 'Recovery incomplete; snapshots preserved at %s\n' "$tmp" >&2
  fi
  cleanup
  exit "$result"
}
trap recover EXIT
if ((was_enabled)); then gnome-extensions disable "$uuid"; fi
if [[ -n "$current" ]]; then mv -T -- "$target" "$tmp/retired"; fi
mv -T -- "$staged" "$target"
if ((was_enabled)); then gnome-extensions enable "$uuid"; fi
if [[ -n "$current" ]]; then
  if [[ -e "$backup" ]]; then mv -T -- "$backup" "$tmp/retired-backup"; fi
  cp -a -- "$tmp/old" "$backup"
fi
mv -T -- "$tmp/pending" "$tmp/committed"
trap cleanup EXIT
echo "Done. Log out and back in to load the new code."
if [[ -z "$current" ]]; then echo "Then enable: gnome-extensions enable $uuid"; fi
