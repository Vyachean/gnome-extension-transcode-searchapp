# Layout-aware App Search

Find applications in the GNOME overview without switching keyboard layouts. Fork of Transcode App Search.

For example, typing `ашкуащч` on a Russian keyboard can find Firefox.

## Behavior

- Native GNOME application search always runs first. If it finds an application, its results are returned unchanged.
- If no application matches, try up to three distinct keyboard-layout corrections, stopping at the first one with application matches. Native system actions are kept; converted system actions are not added.
- If native and corrected searches find no app, a bounded one-edit matcher searches application names (including a typo plus a wrong layout). No external runtime library or disk index.
- Uses configured XKB layouts and variants plus US English. US targets are tried first within each source layout, in configured source order.
- No runtime dependencies, background services or timers. The optional preferences window checks GitHub only on request.

This conservative fallback deliberately prioritizes native results and limits work on the GNOME Shell thread. It may miss a correction if the original input happens to match another application or the intended conversion is outside the first three candidates. The bundled database covers 600 standard XKB layouts and variants, using physical key positions with default pc105 model, no custom XKB options, and unmodified/Shift states. It does not support IBus composition, dead-key sequences, higher modifiers or custom layouts. This is keyboard-layout conversion, not transliteration.

## Preferences

Open preferences with `gnome-extensions prefs transcode-appsearch@vyachean.github.io`. Both search options are enabled by default; changes apply immediately. The interface follows the system locale. The v0.2.1 source includes 51 gettext locale catalogs plus English fallback; see [localization coverage](docs/localization.md). The updates section checks stable GitHub releases only when requested, verifies GNOME 51 compatibility for newer releases and never installs anything.

## Quick start

GitHub Releases is the only publication channel; this fork is developed with AI assistance. Review the code, tests and release notes before installing. Use [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases) for stable releases or explicitly selected test releases. The stable commands below never select a prerelease.

1. Download the inspectable standalone installer (do not execute a network response):

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Review the downloaded file or its [source](transcode-appsearch-update.sh), then install:

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Log out and back in, then enable:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

### Update later

```bash
bash "$HOME/transcode-appsearch-update.sh" update
```

Log out and back in after an update. The helper retains enabled state and one previous copy. **When upgrading from v0.1.0 to v0.2.0 or newer, download the corresponding new helper first**: the v0.1.0 helper cannot install the new schema or translations. Use the new helper for rollback as well. For a test release, download the helper from its release page and use the explicit tag; the latest stable link may still provide v0.1.0's helper. Use the release-specific commands for prereleases (`--tag vX.Y.Z`); the default selects stable releases only. If replacing an existing CI build with the same version, use `update --tag vX.Y.Z --reinstall` so the exact published files are installed.

## Installation details

Requirements: Bash, jq, flock, unzip, sha256sum, GNU coreutils, GLib schema compiler, GNOME Shell and gnome-extensions; curl for online operations. No root access, Node.js, Python or background updater. Run as your desktop user. Disable the old UUID and GNOME Fuzzy App Search before installing and log out/in.

```bash
bash "$HOME/transcode-appsearch-update.sh" check
bash "$HOME/transcode-appsearch-update.sh" rollback
bash "$HOME/transcode-appsearch-update.sh" uninstall
```

For interrupted transactions, use `bash "$HOME/transcode-appsearch-update.sh" recover`. For repair of the same version, use `update --reinstall`. Offline: download the ZIP and its published checksum from the same release, then `install --zip FILE --sha256 HASH` (substitute the actual path and hash). Updates and rollback require logout/login. The helper rejects downgrades except explicit rollback. It verifies release identity, compatible Shell version and SHA-256 before replacing files. SHA-256 from the same publisher checks corruption/mismatch, not publisher compromise; HTTPS/GitHub are trusted. No independent signature or automatic updater is implemented.

## Compatibility and manual CI installation

Only GNOME Shell 51 is targeted. Version 0.1.0 has been verified on Bluefin; v0.2.x preferences require host acceptance.

Download the ZIP from a successful [CI run](https://github.com/Vyachean/gnome-extension-transcode-searchapp/actions). Disable the original extension if installed, then install:

```sh
gnome-extensions disable transcode-appsearch@k.kubusha@gmail.com
gnome-extensions install --force transcode-appsearch.shell-extension.zip
```

Log out and back in, then enable `transcode-appsearch@vyachean.github.io` in Extensions or via the CLI. Do not run both forks simultaneously. Disable GNOME Fuzzy App Search as well; it overrides the same GNOME method.

## Build and validate

Requires Node.js 24, npm, Python 3.12 or newer, GJS for the smoke test, gettext and GLib schema compiler. The verified XKB data is checked in; ordinary builds do not compile or require XKB.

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

The extension is distributed under the [GNU General Public License v2.0](LICENSE). The standalone, separately executed distribution helper is adapted from [Uupd Indicator](https://github.com/Vyachean/uupd-indicator) and remains GPL-3.0-only ([LICENSE.updater](LICENSE.updater)); it is not bundled into or imported by the extension. XKB copyright notices are included in [XKB-COPYRIGHT](XKB-COPYRIGHT).
