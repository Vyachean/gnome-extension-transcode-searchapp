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
while IFS= read -r lang; do
  po="po/$lang.po"
  dir="build/locale/$lang/LC_MESSAGES"
  mkdir -p "$dir"
  msgcmp "$po" build/preferences.pot
  msgfmt --check -o "$dir/transcode-appsearch.mo" "$po"
done < po/LINGUAS
python3 - <<'PY'
from pathlib import Path
from io import BytesIO
from gettext import GNUTranslations
import json
import re
import stat
import zipfile
import xml.etree.ElementTree as ET

root = Path.cwd()
archive = root / "dist/transcode-appsearch.shell-extension.zip"
files = {
    "extension.js": root / "build/src/extension.js",
    "prefs.js": root / "build/src/prefs.js",
    "prefs-transport.js": root / "build/src/prefs-transport.js",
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
locales = (root / "po/LINGUAS").read_text().split()
assert len(set(locales)) == len(locales), "Duplicate locale"
assert set(locales) == {path.stem for path in (root / "po").glob("*.po")}
expected = {f"locale/{lang}/LC_MESSAGES/transcode-appsearch.mo" for lang in locales}
assert expected == {name for name in files if name.endswith(".mo")}
for name in sorted(expected):
    with files[name].open("rb") as catalog:
        translation = GNUTranslations(catalog)
        assert translation.info()["language"] == name.split("/")[1]
        assert translation.gettext("General"), name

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
    assert not any(name.startswith(("node_modules/", "vendor/")) for name in bundle.namelist())
    assert not any(name.endswith(("package.json", "package-lock.json")) for name in bundle.namelist())
    members = set(bundle.namelist())
    javascript = {name for name in members if name.endswith(".js")}
    reachable = set()
    pending = ["extension.js", "prefs.js"]
    while pending:
        name = pending.pop()
        if name in reachable:
            continue
        assert name in javascript, f"Missing JavaScript import: {name}"
        reachable.add(name)
        content = bundle.read(name).decode("utf-8")
        for specifier in re.findall(r"(?:from\s*|import\s*)[\"'](\.[^\"']+)[\"']", content):
            target = str((Path(name).parent / specifier).with_suffix(".js"))
            pending.append(target)
    assert javascript == reachable, f"Unexpected or unreachable JavaScript: {sorted(javascript ^ reachable)}"
    for name in members:
        content = bundle.read(name)
        assert content, f"Empty packaged file: {name}"
        if name == "schemas/gschemas.compiled":
            assert content == files[name].read_bytes(), "Compiled schema differs from validated build output"
        elif name.endswith(".mo"):
            with BytesIO(content) as catalog:
                translation = GNUTranslations(catalog)
                locale = name.split("/")[1]
                assert translation.info()["language"] == locale, name
                assert translation.gettext("General"), name
        else:
            content.decode("utf-8")
    metadata = json.loads(bundle.read("metadata.json"))
    assert metadata["shell-version"] == ["51"]
    assert metadata["settings-schema"] == "org.gnome.shell.extensions.transcode-appsearch"
    assert metadata["gettext-domain"] == "transcode-appsearch"
    schema_names = {name for name in members if name.startswith("schemas/") and name.endswith(".gschema.xml")}
    assert schema_names == {"schemas/org.gnome.shell.extensions.transcode-appsearch.gschema.xml"}
    schema = ET.fromstring(bundle.read(next(iter(schema_names))))
    assert any(node.attrib.get("name") == "layout-search" for node in schema.iter("key"))
    assert bundle.read("layouts.generated.js") == (root / "build/src/layouts.generated.js").read_bytes()
    extension = bundle.read("extension.js").decode("utf-8")
    assert "curl" not in extension and "Soup" not in extension, "Shell extension must not make network requests"
    assert "curl" not in bundle.read("prefs.js").decode("utf-8"), "Preferences must not shell out to curl"
source_extension = (root / "src/extension.ts").read_text()
assert "curl" not in source_extension and "Soup" not in source_extension
print(archive.relative_to(root))
PY
