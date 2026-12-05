#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run generate
npm run typecheck
npm run lint
npm run build
npm test
python3 - <<'PY'
import json
from pathlib import Path
metadata = json.loads(Path("src/metadata.json").read_text())
assert metadata["shell-version"] == ["51"]
assert metadata["uuid"] == "transcode-appsearch@vyachean.github.io"
assert "settings-schema" not in metadata
assert Path("build/src/extension.js").is_file()
PY
