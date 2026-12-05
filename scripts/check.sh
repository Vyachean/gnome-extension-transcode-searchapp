#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

for file in src/*.js; do
  node --input-type=module --check < "$file"
done

python3 - <<'PY'
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

src = Path("src")
metadata = json.loads((src / "metadata.json").read_text())
for field in ("uuid", "name", "description", "url", "settings-schema"):
    assert isinstance(metadata[field], str) and metadata[field].strip(), field
versions = metadata["shell-version"]
assert isinstance(versions, list) and versions and all(
    isinstance(v, str) and re.fullmatch(r"[0-9]+", v) for v in versions
), "Invalid shell-version"
assert len(versions) == len(set(versions)), "Duplicate shell-version"
assert (src / "extension.js").is_file()
assert (src / "prefs.js").is_file()

schemas = [schema for xml in (src / "schemas").glob("*.gschema.xml")
           for schema in ET.parse(xml).getroot().findall("schema")]
matching = [s for s in schemas if s.get("id") == metadata["settings-schema"]]
assert len(matching) == 1, "Missing or duplicate settings-schema"
keys = {k.get("name"): k.get("type") for k in matching[0].findall("key")}
for key in ("enable-cyrillic-to-latin", "enable-latin-to-cyrillic",
            "enable-phonetic-layout"):
    assert keys.get(key) == "b", f"Missing boolean setting: {key}"
PY

node --test
glib-compile-schemas --strict --dry-run src/schemas
echo "Static validation passed."
