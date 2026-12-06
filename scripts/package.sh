#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/check.sh
rm -rf -- build/schemas build/locale
mkdir -p dist build/schemas
cp src/schemas/*.gschema.xml build/schemas/
glib-compile-schemas --strict build/schemas
for key in layout-search typo-search; do
  [[ "$(GSETTINGS_BACKEND=memory gsettings --schemadir build/schemas get org.gnome.shell.extensions.transcode-appsearch "$key")" == true ]]
done
settings_test=$(mktemp -d)
trap 'rm -rf -- "$settings_test"' EXIT
for key in layout-search typo-search; do
  XDG_CONFIG_HOME="$settings_test" GSETTINGS_BACKEND=keyfile gsettings --schemadir build/schemas set org.gnome.shell.extensions.transcode-appsearch "$key" false
  [[ "$(XDG_CONFIG_HOME="$settings_test" GSETTINGS_BACKEND=keyfile gsettings --schemadir build/schemas get org.gnome.shell.extensions.transcode-appsearch "$key")" == false ]]
done
xgettext --language=JavaScript --from-code=UTF-8 --keyword=_ --output=build/preferences.pot build/src/prefs.js
for po in po/*.po; do
  lang=$(basename "$po" .po)
  dir="build/locale/$lang/LC_MESSAGES"
  mkdir -p "$dir"
  msgcmp "$po" build/preferences.pot
  msgfmt --check -o "$dir/transcode-appsearch.mo" "$po"
done
python3 - <<'PY'
from pathlib import Path
from io import BytesIO
import stat
import zipfile

root = Path.cwd()
archive = root / "dist/transcode-appsearch.shell-extension.zip"
files = {
    "extension.js": root / "build/src/extension.js",
    "prefs.js": root / "build/src/prefs.js",
    "releases.js": root / "build/src/releases.js",
    "fuzzy.js": root / "build/src/fuzzy.js",
    "search.js": root / "build/src/search.js",
    "layouts.js": root / "build/src/layouts.js",
    "AUTHORS.md": root / "AUTHORS.md",
    "layouts.generated.js": root / "build/src/layouts.generated.js",
    "metadata.json": root / "src/metadata.json",
    "LICENSE": root / "LICENSE",
    "XKB-COPYRIGHT": root / "XKB-COPYRIGHT",
}
for path in sorted((root / "build/schemas").glob("*")):
    files[f"schemas/{path.name}"] = path
for path in sorted((root / "build/locale").rglob("*.mo")):
    files[path.relative_to(root / "build").as_posix()] = path
assert len([name for name in files if name.endswith(".mo")]) == 6

def bundle_bytes():
    output = BytesIO()
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as bundle:
        for name, path in sorted(files.items()):
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            bundle.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return output.getvalue()

first = bundle_bytes()
assert first == bundle_bytes(), "Non-reproducible archive for identical input"
archive.write_bytes(first)
with zipfile.ZipFile(archive) as bundle:
    assert bundle.testzip() is None
    assert set(bundle.namelist()) == set(files)
print(archive.relative_to(root))
PY
