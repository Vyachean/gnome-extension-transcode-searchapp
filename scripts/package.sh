#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/check.sh
mkdir -p dist
python3 - <<'PY'
from pathlib import Path
import zipfile

root = Path.cwd()
archive = root / "dist/transcode-appsearch.shell-extension.zip"
files = {
    "extension.js": root / "build/src/extension.js",
    "search.js": root / "build/src/search.js",
    "layouts.generated.js": root / "build/src/layouts.generated.js",
    "metadata.json": root / "src/metadata.json",
    "LICENSE": root / "LICENSE",
    "XKB-COPYRIGHT": Path("/usr/share/doc/xkb-data/copyright"),
}
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as bundle:
    for name, path in files.items():
        bundle.write(path, name)
with zipfile.ZipFile(archive) as bundle:
    assert bundle.testzip() is None
    assert set(bundle.namelist()) == set(files)
print(archive.relative_to(root))
PY
