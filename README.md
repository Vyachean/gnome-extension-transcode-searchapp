# Layout-aware App Search

<img src="docs/assets/logo.svg" alt="" width="96" height="96">

Find applications in the GNOME overview without switching your keyboard layout, even when you make a small typo.

[Русский](docs/readme/ru.md) · [Українська](docs/readme/uk.md) · [ქართული](docs/readme/ka.md) · [Deutsch](docs/readme/de.md) · [Français](docs/readme/fr.md) · [Español](docs/readme/es.md) · [Português (Brasil)](docs/readme/pt_BR.md) · [العربية](docs/readme/ar.md) · [हिन्दी](docs/readme/hi.md) · [Türkçe](docs/readme/tr.md)

**GNOME Shell 51** · [Stable download](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest) · [All releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases)

## Features

- Search with the wrong keyboard layout: with German QWERTZ active, `yotero` can find Zotero; with Russian JCUKEN active, `ашкуащч` can find Firefox.
- Correct small typos in application names (for example, `firfeox` can find Firefox), including after layout conversion.
- Keep normal GNOME results and their ordering whenever native search finds an application.
- Enable or disable layout conversion and typo correction independently.
- Follow the system language in preferences (51 locale catalogs plus English fallback).
- No third-party JavaScript runtime libraries, background service, or disk index.

Only GNOME 51 is supported. The stable v0.2.1 release was tested by the maintainer on Bluefin. Layout conversion uses standard configured XKB layouts and US English, not transliteration, custom layouts or input-method composition. At most three distinct layout corrections are attempted; typo correction is limited to one edit per word. Examples assume the relevant app is installed, the stated layout is configured, and native search finds no application first. A native application match takes precedence even if it is not the intended result.

## Install

### Recommended: Extstream

Install [Extstream](https://github.com/Vyachean/extstream) 1.1.0 or newer first. Run as your desktop user, without sudo. Disable the original Transcode App Search and GNOME Fuzzy App Search if installed, then log out and back in.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

After installation, log out and back in, then enable the extension. Extstream does not enable extensions automatically. For updates and adoption of an existing installation, see the [Extstream user guide](https://github.com/Vyachean/extstream). Do not use both updaters on the same installation.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Alternative: standalone helper

Run as your desktop user, without sudo. Requires Bash, jq, flock, unzip, GNU coreutils, curl, GLib schema tools and GNOME's extension tools. If you use the original Transcode App Search or GNOME Fuzzy App Search, disable them and log out and back in first: they modify the same search provider.

1. Download the standalone helper from the latest stable release:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Review the downloaded script or its [source](transcode-appsearch-update.sh), then install:

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Log out and back in, then enable the extension:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Settings

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Both search options are on by default; changes apply immediately. The update check is optional and only queries GitHub when requested. It does not install anything.

## Update and remove with the standalone helper

When upgrading from v0.1.0, download the latest helper first using the download command above.

- Check: `bash "$HOME/transcode-appsearch-update.sh" check`
- Update: `bash "$HOME/transcode-appsearch-update.sh" update`
- Rollback: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Uninstall: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Run only the command for the action you want. Log out and back in after updating or rolling back. The helper preserves enabled state during updates and retains one previous copy. Default operations select stable releases only. SHA-256 verifies integrity against the publisher's checksum, not independent authenticity.

[Advanced installation, recovery, prerequisites and prereleases](docs/installation.md) · [Extstream](https://github.com/Vyachean/extstream) (independent updater; consult its current documentation for available commands).

## Project

GitHub Releases is the only distribution channel. This AI-assisted fork of [Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) is maintained for the supported GNOME version.

[Development and validation](docs/development.md) · [Manager workflow](docs/task-setter-workflow.md) · [Architecture](docs/architecture.md) · [Localization](docs/localization.md) · [Contributing](CONTRIBUTING.md) · [Authors](AUTHORS.md)

The extension is [GPL-2.0](LICENSE); the separate helper adapted from [Uupd Indicator](https://github.com/Vyachean/uupd-indicator) is [GPL-3.0-only](LICENSE.updater). [XKB copyright notices](XKB-COPYRIGHT). Translations are AI-assisted and have not received independent native-speaker review. Corrections are welcome.
