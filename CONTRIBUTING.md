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

Commit the generated data and matching copyright file. The separate Verify XKB data workflow regenerates them and checks equality. The compiler is pinned to libxkbcommon 1.13.2 commit `d1442aaa6b635551182e83c3b55037f4c118c962`; xkeyboard-config 2.49 has a verified SHA-256. Ordinary CI and release builds use the checked-in data and do not rebuild XKB.

## Runtime validation

Test on GNOME 51 before release: enable/disable and repeat, normal and wrong-layout searches, rapid input, changing configured layouts while enabled, variants, native result ordering, and journal errors. Measure native search latency with and without the extension, and verify parental-control behavior. The GJS smoke test is not a running Shell session.

## Releases

Use GitHub Releases only. Update package and metadata version-name consistently, merge the tested changes and push a matching version tag. CI builds with read-only permissions, audits npm dependencies, and creates a draft GitHub release in a separate write-enabled job. Review and publish manually. ZIP entry order, timestamps and permissions are fixed; the whole host toolchain is not pinned bit-for-bit.

All six stable Oxlint categories are errors. Documented exceptions allow idiomatic language constructs and interoperability with GNOME; no unsafe-type or promise-safety rules are disabled.
