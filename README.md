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

Run as your desktop user, without sudo. If you use the original Transcode App Search or GNOME Fuzzy App Search, disable them and log out and back in first: they modify the same search provider.

1. Install [Extstream](https://github.com/Vyachean/extstream) 1.1.0 or newer (skip this step if already installed). With Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Without Homebrew, follow the [Extstream installation guide](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md).

2. In your normal GNOME Wayland session, run:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Review the source and choose notification approval (`y`, recommended) or automatic delivery (`a`). If the extension is already installed, follow Extstream's adoption instructions.

3. After a fresh installation, log out and back in, then enable the extension:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Settings

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

Both search options are on by default; changes apply immediately. The update check in the extension's preferences is optional and only queries GitHub when requested. It does not install anything.

## Update and remove

Extstream attempts to set up daily checks for fresh installations. Use `extstream setup` if scheduling fails. To check or deliver updates manually, run the command you need:

- Check: `extstream check transcode-appsearch@vyachean.github.io`
- Update: `extstream update transcode-appsearch@vyachean.github.io`

GNOME applies prepared updates at the next Shell startup. Native delivery does not create a new rollback backup. Extstream never activates extensions or changes their settings.

[Removal, recovery, manual installation and migration from the legacy helper](docs/installation.md) · [Extstream user guide](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md).

## Project

GitHub Releases is the only distribution channel. This AI-assisted fork of [Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) is maintained for the supported GNOME version.

[Development and validation](docs/development.md) · [Architecture](docs/architecture.md) · [Localization](docs/localization.md) · [Contributing](CONTRIBUTING.md) · [Authors](AUTHORS.md)

The extension is [GPL-2.0](LICENSE); the separate helper adapted from [Uupd Indicator](https://github.com/Vyachean/uupd-indicator) is [GPL-3.0-only](LICENSE.updater). [XKB copyright notices](XKB-COPYRIGHT). Translations are AI-assisted and have not received independent native-speaker review. Corrections are welcome.
