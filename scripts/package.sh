#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/check.sh
mkdir -p dist
python3 - <<'PY'
from pathlib import Path
from io import BytesIO
import os
import stat
import zipfile

root = Path.cwd()
archive = root / "dist/transcode-appsearch.shell-extension.zip"
files = {
    "extension.js": root / "build/src/extension.js",
    "search.js": root / "build/src/search.js",
    "layouts.js": root / "build/src/layouts.js",
    "AUTHORS.md": root / "AUTHORS.md",
    "layouts.generated.js": root / "build/src/layouts.generated.js",
    "metadata.json": root / "src/metadata.json",
    "LICENSE": root / "LICENSE",
    "XKB-COPYRIGHT": Path(os.environ.get("TRANSCODE_XKB_LICENSE", "/usr/share/doc/xkb-data/copyright")),
}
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
