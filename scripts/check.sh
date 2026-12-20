#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m ruff check scripts
python3 -m ruff format --check scripts
python3 -m mypy --strict scripts/generate-layouts.py scripts/check-readmes.py scripts/check-branding.py
python3 scripts/check-readmes.py
python3 scripts/check-branding.py
npm run typecheck
npm run lint
npm run format:check
npm run build
npm test
if command -v gjs >/dev/null; then
  gjs -m build/tests/gjs-smoke.js
elif [[ "${CI:-}" == true ]]; then
  echo 'GJS is required in CI' >&2; exit 1
fi
npm run benchmark
python3 - <<'PY'
import json
from pathlib import Path
metadata = json.loads(Path("src/metadata.json").read_text())
assert metadata["shell-version"] == ["51"]
assert metadata["uuid"] == "transcode-appsearch@vyachean.github.io"
assert metadata["settings-schema"] == "org.gnome.shell.extensions.transcode-appsearch"
assert metadata["gettext-domain"] == "transcode-appsearch"
assert metadata["version-name"] == json.loads(Path("package.json").read_text())["version"]
assert Path("build/src/extension.js").is_file()
PY
