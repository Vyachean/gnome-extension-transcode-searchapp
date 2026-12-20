# Installation, recovery and troubleshooting

For the basic installation and updates, see the [user guide](../README.md).

## Recommended: Extstream

Install Extstream 1.1.0 or newer first. On a supported Linux host with Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
```

For other installation methods, see the [Extstream v1.2.0 user guide](https://github.com/Vyachean/extstream/blob/v1.2.0/docs/user-guide.md). Disable conflicting extensions and log out and back in before installing.

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Review the release and select an update mode. For an existing standalone installation, use the same command and follow Extstream's adoption prompts; consult its user guide before replacing unmanaged files. Stop using the standalone helper for this installation once adopted. Log out and back in as needed and enable the extension manually. For subsequent updates, use `extstream update transcode-appsearch@vyachean.github.io`. A queued update is applied at a later supported Shell startup. Native delivery creates no new rollback backup.

If installation succeeds but scheduling daily checks fails, resolve the reported integration issue, inspect `extstream status`, and run `extstream resume`. You can also use `extstream setup` to enable scheduling; see the linked user guide for details.

To uninstall, first stop tracking the extension:

```sh
extstream remove transcode-appsearch@vyachean.github.io
```

Extstream removal does not uninstall extension files. Only after the removal succeeds, uninstall the extension:

```sh
gnome-extensions uninstall transcode-appsearch@vyachean.github.io
```

If removal refuses because a previous tree is recorded, follow the linked Extstream user guide to handle the backup before retrying. Use the standalone helper instructions below for explicit prerelease testing.

## Installation details (standalone helper)

Requirements: Bash, jq, flock, unzip, sha256sum, GNU coreutils, GLib schema compiler, GNOME Shell and gnome-extensions; curl for online operations. No root access, Node.js, Python or background updater. Run as your desktop user. Disable the original extension (`transcode-appsearch@k.kubusha@gmail.com`) and GNOME Fuzzy App Search if installed before installing and log out/in.

- `bash "$HOME/transcode-appsearch-update.sh" check`
- `bash "$HOME/transcode-appsearch-update.sh" rollback`
- `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Run only the command for the action you want.

For interrupted transactions, use `bash "$HOME/transcode-appsearch-update.sh" recover`. For repair of the same version, use `update --reinstall`. Offline: download the ZIP and its published checksum from the same release, then `install --zip FILE --sha256 HASH` (substitute the actual path and hash). Updates and rollback require logout/login. The helper rejects downgrades except explicit rollback. It verifies release identity, compatible Shell version and SHA-256 before replacing files. SHA-256 from the same publisher checks corruption/mismatch, not publisher compromise; HTTPS/GitHub are trusted. No independent signature or automatic updater is implemented.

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
