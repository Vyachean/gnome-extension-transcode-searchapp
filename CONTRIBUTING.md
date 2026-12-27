# Contributing

Target only the current stable GNOME Shell major version. Keep the GNOME dependency boundary small; do not add a legacy compatibility path, background services, or runtime dependencies.

Install development dependencies as described in [the development guide](docs/development.md), then run `bash scripts/package.sh`. CI requires strict TypeScript, type-aware Oxlint with zero warnings, Oxfmt, Ruff, strict mypy, unit tests, GJS smoke tests, conversion benchmarks and ZIP checks. Do not suppress type or correctness errors. Third-party declaration files are excluded from declaration-library validation, not project type checking.

## Dependency maintenance

Dependabot checks npm, pip and GitHub Actions version updates monthly. Keep Dependabot alerts and security updates enabled in the repository's security settings: security updates are advisory-triggered and must not wait for the monthly version-update schedule. Review security PRs promptly, require CI, and do not enable automatic merges. The npm audit in CI remains enabled. XKB is build-time data only; review the pinned upstream releases and security advisories quarterly and regenerate the database only when justified. Security fixes to the XKB generation toolchain should be reviewed promptly, irrespective of the quarterly cadence. Do not change the published stable ZIP for maintenance-only changes.

## Update XKB data

Only when updating the keyboard database, install the XKB build tools listed in `.github/workflows/xkb-data.yml` and run:

```sh
bash scripts/build-xkb.sh
set -a
source .xkb-build/env
set +a
python3 scripts/generate-layouts.py
cp "$TRANSCODE_XKB_LICENSE" XKB-COPYRIGHT
```

Commit the generated data and matching copyright file. The separate Verify XKB data workflow regenerates them and checks equality. The compiler is pinned to libxkbcommon 1.13.2 commit `d1442aaa6b635551182e83c3b55037f4c118c962`. xkeyboard-config 2.49 is pinned to commit `2ec770a0085bf776de749e185ca40e50213fb21f`, verified as the peeled commit of upstream tag object `fbf67ffce5c53cd01d21671c3b02ad389435dc68`. The GitLab archive URL changed its served container format while retaining its URL, so its historical bzip2 checksum no longer validates current downloads; fetching the immutable commit avoids that format drift. Ordinary CI and release builds use the checked-in data and do not rebuild XKB.

## Runtime validation

CI runs the exact packaged archive in an isolated, offline GNOME Shell 51
process. The acceptance suite uses the real Overview search entry and result
actors, configured XKB sources and variant, rapid input, lifecycle changes,
policy filtering at the provider boundary, and paired latency samples. This is
automated GNOME Shell integration evidence; it does not establish Bluefin,
physical keyboard, external account-service, or real-profile acceptance.
Maintainer reports from those environments are useful optional feedback.

## Releases

Use GitHub Releases only. Update package and metadata version-name consistently, merge the tested changes and push a matching version tag. CI builds with read-only permissions, audits npm dependencies, and creates a draft GitHub release in a separate write-enabled job. Review and publish manually. Stable promotion requires a reviewed request with `acceptance: "isolated-gnome51"`; the workflow downloads and verifies the exact published ZIP, then runs the isolated suite before its metadata-only promotion. Never overwrite assets or move tags, and never describe this as real Bluefin acceptance. ZIP entry order, timestamps and permissions are fixed; the whole host toolchain is not pinned bit-for-bit.

All six stable Oxlint categories are errors. Documented exceptions allow idiomatic language constructs and interoperability with GNOME; no unsafe-type or promise-safety rules are disabled.
