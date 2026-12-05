# Contributing

Keep changes small and focused. Submit pull requests against the default branch; separate infrastructure changes from search behavior changes where practical.

## Validation

Run the same checks as CI:

```sh
bash scripts/check.sh
bash scripts/package.sh
```

For changes affecting GNOME Shell, test in an actual GNOME session and record the Shell version, distribution and results:

- Enable and disable the extension without errors.
- Search for an installed application using its normal name and the wrong keyboard layout.
- Test both conversion directions and the phonetic mapping.
- Toggle each preference and verify that it changes search behavior.
- Check that normal results remain available, duplicates are absent, and disabling restores normal search.
- Inspect the user journal for extension errors.

Do not add a GNOME Shell version to metadata solely because static checks pass.

Keep upstream attribution and the existing license. Release only after runtime verification on the target GNOME version. GitHub Releases are the distribution channel; do not publish to GNOME Extensions.

## GitHub releases

After runtime verification, merge the tested changes into the default branch
and push a version tag (for example, `v0.1.0`). The release workflow checks
that the tag points to a commit reachable from the default branch, runs the
tests, builds the ZIP, and creates a draft GitHub release. Review and publish
the draft in GitHub only after confirming the tested compatibility range.
No automated upload to GNOME Extensions is configured.
