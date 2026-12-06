# Layout-aware App Search

Find applications in the GNOME overview without switching keyboard layouts. Fork of Transcode App Search.

For example, typing `ашкуащч` on a Russian keyboard can find Firefox.

## Behavior

- Native GNOME application search always runs first. If it finds an application, its results are returned unchanged.
- If no application matches, try up to three distinct keyboard-layout corrections, stopping at the first one with application matches. Native system actions are kept; converted system actions are not added.
- If native and corrected searches find no app, a bounded one-edit matcher searches application names (including a typo plus a wrong layout). No external runtime library or disk index.
- Uses configured XKB layouts and variants plus US English. US targets are tried first within each source layout, in configured source order.
- No runtime dependencies, background services, timers, extra preferences, or subprocesses.

This conservative fallback deliberately prioritizes native results and limits work on the GNOME Shell thread. It may miss a correction if the original input happens to match another application or the intended conversion is outside the first three candidates. The bundled database covers 600 standard XKB layouts and variants, using physical key positions with default pc105 model, no custom XKB options, and unmodified/Shift states. It does not support IBus composition, dead-key sequences, higher modifiers or custom layouts. This is keyboard-layout conversion, not transliteration.

## Compatibility and installation

Only GNOME Shell 51 is targeted. Runtime verification is required before the first stable release.

Download the ZIP from a successful [CI run](https://github.com/Vyachean/gnome-extension-transcode-searchapp/actions). Disable the original extension if installed, then install:

```sh
gnome-extensions disable transcode-appsearch@k.kubusha@gmail.com
gnome-extensions install --force transcode-appsearch.shell-extension.zip
```

Log out and back in, then enable `transcode-appsearch@vyachean.github.io` in Extensions or via the CLI. Do not run both forks simultaneously. Disable GNOME Fuzzy App Search as well; it overrides the same GNOME method.

## Build and validate

Requires Node.js 24, npm, Python 3.12 or newer, and GJS for the smoke test. The verified XKB data is checked in; ordinary builds do not compile or require XKB.

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
bash scripts/package.sh
```

CI checks strict TypeScript, type-aware Oxlint, Oxfmt, Ruff, mypy, unit tests, GJS smoke tests, and deterministic ZIP assembly. The ZIP is in `dist/`. See [CONTRIBUTING.md](CONTRIBUTING.md) for updating the XKB data and [architecture](docs/architecture.md) for the runtime design.

## Releases and license

Releases are distributed through [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases), not GNOME Extensions.

Based on [statyan/gnome-extension-transcode-searchapp](https://github.com/statyan/gnome-extension-transcode-searchapp). Original authors and contributors are credited in the upstream repository and Git history; see [AUTHORS.md](AUTHORS.md).

Distributed under the [GNU General Public License v2.0](LICENSE). XKB copyright notices are included in [XKB-COPYRIGHT](XKB-COPYRIGHT).
