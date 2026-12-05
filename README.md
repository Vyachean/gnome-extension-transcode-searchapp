# Transcode App Search

Search for applications in the GNOME overview without switching keyboard layouts.

For example, typing `ашкуащч` using the Russian layout matches Firefox (the same keys as `firefox`). Normal GNOME application search remains available alongside converted queries.

## Features

- Latin and Cyrillic keyboard-layout conversion in both directions.
- Russian and Ukrainian keyboard mappings, plus the inherited Russian phonetic layout.
- Individual conversion methods can be enabled or disabled in preferences.
- Duplicate application results are removed.

## Compatibility

GNOME Shell 45–51 are declared in the metadata for development testing. The application search provider interface was inspected in GNOME 45, 50 and 51. Actual GNOME Shell runtime compatibility is not yet independently verified in this fork.

This is a development fork; stable builds will be distributed via [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases), not via GNOME Extensions. The original extension is available on [GNOME Extensions](https://extensions.gnome.org/extension/928/transcodeappsearch/).

## Install a development build

Download the extension ZIP from a successful [GitHub Actions run](https://github.com/Vyachean/gnome-extension-transcode-searchapp/actions), or build it from source as described below.

```sh
gnome-extensions install transcode-appsearch.shell-extension.zip
```

Log out and back in if necessary, then enable the extension via the Extensions application.

The fork uses the independent UUID `transcode-appsearch@vyachean.github.io` and its own GSettings schema. Disable the original extension before enabling this fork; both modify the same GNOME search provider. Preferences start at their defaults.

## Build and validate

Requirements: Bash, Python 3, Node.js, GLib development utilities (`glib-compile-schemas`), and standard Linux command-line tools.

```sh
bash scripts/check.sh
bash scripts/package.sh
```

The installable archive is created in `dist/`. CI runs static validation, unit tests and packaging; it does not establish GNOME Shell runtime compatibility.

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and runtime testing.

## Credits and license

Based on [statyan/gnome-extension-transcode-searchapp](https://github.com/statyan/gnome-extension-transcode-searchapp). Original authors and contributors are credited in the upstream repository and Git history.

Distributed under the [GNU General Public License v2.0](LICENSE).
