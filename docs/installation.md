# Installation, recovery and troubleshooting

For the basic installation and updates, see the [user guide](../README.md).

## Extstream (recommended)

Use the [README](../README.md) for installation with Extstream 1.1.0 or newer in GNOME 51 Wayland. If the existing extension was installed with the standalone helper, use the same URL installation command and follow Extstream's explicit adoption and verified-update instructions; do not overwrite files or use both updaters concurrently. Adoption alone does not prove release provenance.

Fresh installation attempts to configure daily checks. If scheduling fails, run `extstream setup`. See the [Extstream user guide](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md) for notifications, manual updates, diagnostic commands and recovery. GNOME applies pending updates at Shell startup; native delivery does not create a new rollback backup.

To uninstall an Extstream-managed extension, first resolve any pending delivery or recovery using the Extstream guide, then stop tracking it and remove it using GNOME's extension tools:

```sh
extstream remove transcode-appsearch@vyachean.github.io
gnome-extensions uninstall transcode-appsearch@vyachean.github.io
```

Run the second command only after tracking has been removed successfully. Extstream removal alone does not uninstall the extension.

## Legacy standalone helper (alternative)

Do not use this helper concurrently with Extstream for the same extension. Download the helper from the stable release, review the script or its [source](../transcode-appsearch-update.sh), then install:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

Log out and back in, then enable the extension with `gnome-extensions enable transcode-appsearch@vyachean.github.io`.

### Helper requirements and recovery

Requirements: Bash, jq, flock, unzip, sha256sum, GNU coreutils, GLib schema compiler, GNOME Shell and gnome-extensions; curl for online operations. No root access, Node.js, Python or background updater. Run as your desktop user. Disable the original extension (`transcode-appsearch@k.kubusha@gmail.com`) and GNOME Fuzzy App Search if installed before installing and log out/in.

- `bash "$HOME/transcode-appsearch-update.sh" check`
- `bash "$HOME/transcode-appsearch-update.sh" update`
- `bash "$HOME/transcode-appsearch-update.sh" rollback`
- `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Run only the command for the action you want.

For interrupted transactions, use `bash "$HOME/transcode-appsearch-update.sh" recover`. For repair of the same version, use `update --reinstall`. Offline: download the ZIP and its published checksum from the same release, then `install --zip FILE --sha256 HASH` (substitute the actual path and hash). Updates and rollback require logout/login. The helper rejects downgrades except explicit rollback. It verifies release identity, compatible Shell version and SHA-256 before replacing files. SHA-256 from the same publisher checks corruption/mismatch, not publisher compromise; HTTPS/GitHub are trusted. The legacy helper implements neither independent signatures nor automatic updates.

## Manual CI installation

Only GNOME Shell 51 is targeted. The stable v0.2.1 release was accepted by the maintainer on Bluefin. Other distributions and GNOME major versions have not been verified by that acceptance.

Download the ZIP from a successful [CI run](https://github.com/Vyachean/gnome-extension-transcode-searchapp/actions). Disable the original extension if installed, then install:

```sh
gnome-extensions disable transcode-appsearch@k.kubusha@gmail.com
gnome-extensions install --force transcode-appsearch.shell-extension.zip
```

Log out and back in, then enable `transcode-appsearch@vyachean.github.io` in Extensions or via the CLI. Do not run both forks simultaneously. Disable GNOME Fuzzy App Search as well; it overrides the same GNOME method.


## Prereleases and upgrading an old helper

**When upgrading from v0.1.0 to v0.2.0 or newer, download the corresponding new helper first**: the v0.1.0 helper cannot install the new schema or translations. Use the new helper for rollback as well. For a test release, download the helper from its release page and use the explicit tag; the latest stable link may still provide v0.1.0's helper. Use the release-specific commands for prereleases (`--tag vX.Y.Z`); the default selects stable releases only. If replacing an existing CI build with the same version, use `update --tag vX.Y.Z --reinstall` so the exact published files are installed.
