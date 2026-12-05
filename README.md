# Transcode App Search

Find applications in the GNOME overview without switching keyboard layouts.

Typing `ашкуащч` on a Russian keyboard finds Firefox. Normal application search is preserved.

## Features

- Automatically uses the configured XKB input sources in GNOME Settings, plus US English as a fallback.
- Supports standard layouts and variants available in the XKB database used to build the extension.
- No extra runtime dependencies, background service, or extension-specific preferences.
- Native GNOME search, including parental-control filtering and usage ranking; the first native result is kept, and a distinct converted match gets the second slot.
- Duplicate queries and application results are removed.

The converter uses physical keyboard positions at the base and Shift states. The database uses the default pc105 model and no XKB options. Custom layouts missing from the bundled XKB data, input methods (IBus), compose/dead-key sequences and higher modifier levels are not supported. This is keyboard-layout conversion, not transliteration.

## Compatibility

Only the current GNOME Shell major version (51) is targeted. Runtime verification is required before releasing a stable build. Older GNOME releases are not maintained.

## Install a development build

Download the ZIP from a successful [CI run](https://github.com/Vyachean/gnome-extension-transcode-searchapp/actions).

```sh
gnome-extensions disable transcode-appsearch@k.kubusha@gmail.com
gnome-extensions install transcode-appsearch.shell-extension.zip
```

Log out and back in, then enable `transcode-appsearch@vyachean.github.io` via Extensions or the CLI. Do not run the original extension and this fork simultaneously.

## Build and validate

Requires Node.js 24, npm, Python 3.12 or newer, libxkbcommon and the XKB layout database. CI uses pinned upstream XKB sources, GJS and Python tooling on Ubuntu 26.04. Local builds may use the system XKB packages.

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
bash scripts/package.sh
```

The build generates layout maps from XKB, type-checks strict TypeScript, runs type-aware Oxlint, Oxfmt, unit tests and a conversion microbenchmark, then packages only the JavaScript needed at runtime. The ZIP is in `dist/`.

## Releases and license

This fork distributes releases through [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases), not GNOME Extensions.

Based on [statyan/gnome-extension-transcode-searchapp](https://github.com/statyan/gnome-extension-transcode-searchapp). Original authors and contributors are credited in the upstream repository and Git history.

Distributed under the [GNU General Public License v2.0](LICENSE). Generated XKB data is accompanied by its distribution copyright notices.
