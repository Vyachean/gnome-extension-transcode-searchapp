# Contributing

Target only the current stable GNOME Shell major version. Keep the GNOME dependency boundary small. Do not add a legacy compatibility path.

Install `requirements-dev.txt`, run `npm ci` and `bash scripts/package.sh`. CI must pass strict TypeScript, type-aware Oxlint with zero warnings, Oxfmt, unit tests, GJS smoke tests, strict mypy/Ruff, conversion benchmarks and ZIP checks. Do not silence type errors or lint errors to make CI green. Narrow lint exceptions document the native GNOME method reference, private readiness flag and deliberately sequential searches. Third-party declaration files are excluded from declaration-library validation, not project type checking.

Test in an actual GNOME session before releasing:

- Enable/disable repeatedly; check the user journal for errors.
- Check normal search, wrong-layout search, multiple configured sources, and a layout variant.
- Change input sources while the extension is enabled.
- Verify original results and ordering, cancellation, no duplicate results, and restoration after disabling.
- Measure latency with and without the extension, especially with multiple configured input sources.

Use GitHub Releases only. After runtime verification, merge the tested changes and push a version tag (for example, `v0.1.0`). CI creates a draft GitHub release; review and publish it manually.

Lint policy: all six stable categories are errors. Explicit exceptions permit standard language constructs (async/await, optional chaining, null/undefined, continue, ternaries), avoid conflicting declaration/sorting conventions, allow idiomatic function signatures, and preserve interoperability with mutable GNOME types. Tests may use literal numbers and report benchmark results. No unsafe-type or promise-safety checks are disabled.
