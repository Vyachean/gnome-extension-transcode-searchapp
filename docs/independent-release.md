# Independent distribution

GitHub Releases only. Never publish to EGO. The extension is GPL-2.0; the separately executed Bash installer is GPL-3.0-only, adapted from Uupd Indicator. It is not linked or packaged into the extension.

1. Review and merge the PR using squash merge. Set matching package.json and metadata.json version-name values (canonical three-part SemVer). Create an immutable tag vX.Y.Z on that mainline commit.
2. The tag workflow builds, runs strict checks and distribution tests, assembles a source archive, manifest, checksums and installer, and creates a **draft prerelease**. No overwrite, no automatic stable publication.
3. Review all assets and release notes; publish the prerelease explicitly. Install the exact tagged ZIP on GNOME 51 and record its SHA-256, source commit and acceptance results.
4. Only after real-host acceptance, edit the existing release to stable/latest without rebuilding or changing assets. If fixes are required, create a new version rather than replacing assets.

The installer has the same commands as Uupd Indicator. It selects the latest published stable release, not an automatic search across older versions; unsupported Shell versions fail closed. Explicit --tag selects published test releases. It checks identity, compatibility, checksum and archive layout before any installation change, holds a lock and preserves snapshots for recovery. An interrupted transaction blocks further commands except recover. Updates preserve enabled state; a new installation needs explicit enable after logout/login. No guarantee of recovery from abrupt storage failure or concurrent external edits. The user trusts the publisher and GitHub/HTTPS; checksums are not independent signatures. No background requests or auto-install. No EGO updater. Real-host installation and recovery remain unverified until tested.

CI preflight assembles release assets and exercises the actual Bash helper with the real ZIP, isolated directories and mocked GNOME/GitHub. No publication during ordinary CI.
