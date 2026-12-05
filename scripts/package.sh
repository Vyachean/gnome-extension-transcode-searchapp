#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

bash scripts/check.sh
mkdir -p dist
python3 - <<'PY'
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

root = Path.cwd()
archive = root / "dist/transcode-appsearch.shell-extension.zip"
with tempfile.TemporaryDirectory() as temp:
    stage = Path(temp)
    for name in ("extension.js", "search.js", "metadata.json", "prefs.js"):
        shutil.copy2(root / "src" / name, stage / name)
    shutil.copy2(root / "LICENSE", stage / "LICENSE")
    (stage / "schemas").mkdir()
    for schema in (root / "src/schemas").glob("*.gschema.xml"):
        shutil.copy2(schema, stage / "schemas" / schema.name)
    subprocess.run(["glib-compile-schemas", "--strict", str(stage / "schemas")],
                   check=True)
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as bundle:
        for path in sorted(stage.rglob("*")):
            if path.is_file():
                bundle.write(path, path.relative_to(stage))
with zipfile.ZipFile(archive) as bundle:
    assert bundle.testzip() is None
    assert {"extension.js", "search.js", "metadata.json", "prefs.js", "LICENSE",
            "schemas/gschemas.compiled"}.issubset(bundle.namelist())
print(archive.relative_to(root))
PY
