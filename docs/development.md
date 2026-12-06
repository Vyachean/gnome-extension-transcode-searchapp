# Development and validation

## Behavior

- Native GNOME application search always runs first. If it finds an application, its results are returned unchanged.
- If no application matches, try up to three distinct keyboard-layout corrections, stopping at the first one with application matches. Native system actions are kept; converted system actions are not added.
- If native and corrected searches find no app, a bounded one-edit matcher searches application names (including a typo plus a wrong layout). No external runtime library or disk index.
- Uses configured XKB layouts and variants plus US English. US targets are tried first within each source layout, in configured source order.
- No third-party JavaScript runtime libraries, background services or timers. The optional preferences window checks GitHub only on request.

This conservative fallback deliberately prioritizes native results and limits work on the GNOME Shell thread. It may miss a correction if the original input happens to match another application or the intended conversion is outside the first three candidates. The bundled database covers 600 standard XKB layouts and variants, using physical key positions with default pc105 model, no custom XKB options, and unmodified/Shift states. It does not support IBus composition, dead-key sequences, higher modifiers or custom layouts. This is keyboard-layout conversion, not transliteration.

## Build and validate

Requires Node.js 24, npm, Python 3.12 or newer, GJS for the smoke test, gettext and GLib schema compiler. The verified XKB data is checked in; ordinary builds do not compile or require XKB.

```sh
npm ci --ignore-scripts
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
bash scripts/package.sh
```

CI checks strict TypeScript, type-aware Oxlint, Oxfmt, Ruff, mypy, unit tests, GJS smoke tests, and deterministic ZIP assembly. The ZIP is in `dist/`. See [CONTRIBUTING.md](../CONTRIBUTING.md) for updating the XKB data and [architecture](architecture.md) for the runtime design.


See [independent distribution](independent-release.md) and [localization](localization.md).
