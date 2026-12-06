# Independent distribution

GitHub Releases only. Never publish to EGO. The extension is GPL-2.0; the separately executed Bash installer is GPL-3.0-only, adapted from Uupd Indicator. It is not linked or packaged into the extension.

1. Review and merge the PR using squash merge. Set matching package.json and metadata.json version-name values (canonical three-part SemVer). An explicit reviewed `.github/release-request.json` change merged into master may request a prerelease (`{"mode":"prerelease","publish":true,"tag":"vX.Y.Z"}`). Otherwise create an immutable tag vX.Y.Z on that mainline commit.
2. The tag workflow builds, runs strict checks and distribution tests, assembles a source archive, manifest, checksums and installer, and creates a **draft prerelease**. A master request creates a new tag on the exact checked commit and publishes the verified prerelease; an ordinary tag-only build stays a draft. Existing tags are never moved or release assets overwritten. No automatic stable publication.
3. Review the source and release notes before merging a request, or publish a prepared draft explicitly. Install the exact tagged ZIP on GNOME 51 and record its SHA-256, source commit and acceptance results.
4. Only after real-host acceptance, merge an explicit reviewed `.github/stable-request.json` containing `host_acceptance: true`, `publish: true`, the exact tag, commit and ZIP SHA-256. The promotion workflow verifies the published assets and changes release metadata only, without rebuilding or changing assets. If fixes are required, create a new version rather than replacing assets.

The installer has the same commands as Uupd Indicator. It selects the latest published stable release, not an automatic search across older versions; unsupported Shell versions fail closed. Explicit --tag selects published test releases. It checks identity, compatibility, checksum and archive layout before any installation change, holds a lock and preserves snapshots for recovery. An interrupted transaction blocks further commands except recover. Updates preserve enabled state; a new installation needs explicit enable after logout/login. No guarantee of recovery from abrupt storage failure or concurrent external edits. The user trusts the publisher and GitHub/HTTPS; checksums are not independent signatures. No background requests or auto-install. No EGO updater. Real-host acceptance of v0.1.0 was reported by the maintainer on 2026-12-06: update from CI build, version check, rollback and reinstall succeeded; search works after re-login. The release ZIP digest is recorded in the promotion request; interrupted-process recovery has automated coverage, not real-host acceptance.

CI preflight assembles release assets and exercises the actual Bash helper with the real ZIP, isolated directories and mocked GNOME/GitHub. No publication during ordinary CI.

Starting with v0.2.0, archives include a GSettings schema, prefs.js and locale catalogs. Download the updated standalone helper before upgrading from v0.1.0. The new helper accepts the old schema-free archive and supports rollback; settings are kept by GSettings.

CI tests the migration and rollback using the exact published v0.1.0 archive, pinned by SHA-256, rather than a synthetic prior version. Local distribution tests can set PREVIOUS_RELEASE_ZIP to that archive; without it the migration-specific test is skipped.

For v0.2.1 the updater archive whitelist and entry limit already accommodate the expanded locale set; no new updater protocol or runtime dependency is needed. Localization is packaged at build time.

The installer validates the staged schema ID, path, boolean keys and defaults before updating or rolling back. CI also exercises settings preservation with the pinned published v0.2.0 archive (PREFERENCES_RELEASE_ZIP).
