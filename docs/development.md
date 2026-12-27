# Development and validation

## Behavior

- Native GNOME application search always runs first. If it finds an application, its results are returned unchanged.
- If no application matches, try up to three distinct keyboard-layout corrections, stopping at the first one with application matches. Native system actions are kept; converted system actions are not added.
- If native and corrected searches find no app, a bounded one-edit matcher searches application names (including a typo plus a wrong layout). No external runtime library or disk index.
- Uses configured XKB layouts and variants plus US English. US targets are tried first within each source layout, in configured source order.
- No third-party JavaScript runtime libraries, background services or timers. The optional preferences window checks GitHub only on request.

This conservative fallback deliberately prioritizes native results and limits work on the GNOME Shell thread. It may miss a correction if the original input happens to match another application or the intended conversion is outside the first three candidates. The bundled database covers 600 standard XKB layouts and variants, using physical key positions with default pc105 model, no custom XKB options, and unmodified/Shift states. It does not support IBus composition, dead-key sequences, higher modifiers or custom layouts. This is keyboard-layout conversion, not transliteration.

## Build and validate

Requires Node.js 24, npm, Python 3.12 or newer, GJS with the Soup 3 typelib (`gir1.2-soup-3.0` on Debian/Ubuntu; `libsoup3` on Fedora), gettext and GLib schema compiler. The verified XKB data is checked in; ordinary builds do not compile or require XKB.

```sh
npm ci --ignore-scripts
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
bash scripts/package.sh
```

CI checks strict TypeScript, type-aware Oxlint, Oxfmt, Ruff, mypy, unit tests, GJS smoke tests, and deterministic ZIP assembly. The ZIP is in `dist/`. See [CONTRIBUTING.md](../CONTRIBUTING.md) for updating the XKB data and [architecture](architecture.md) for the runtime design.


See [independent distribution](independent-release.md) and [localization](localization.md).

## Targeted checks and diagnostics

Install the locked dependencies once as above. Reuse `node_modules`, `.venv` and the container image between iterations. Examples from the repository root:

In a ProPR executor, `bash .propr/setup.sh` prepares the locked npm dependencies with lifecycle scripts disabled. It can be rerun; each run reinstalls from the lockfile. Python and system prerequisites remain separate.

```sh
npm run build
node --test build/tests/search.test.js  # search changes; select other affected tests as needed
gjs -m build/tests/gjs-smoke.js         # built GJS-compatible modules
bash scripts/prefs-smoke.sh             # after package.sh; requires Xvfb, xauth, libadwaita and en_US.UTF-8
bash scripts/extension-diagnostics.sh   # status and recent matching Shell journal lines in the current session
```

For native integration acceptance, run `bash scripts/package.sh`, then `bash scripts/shell-smoke.sh`. Pass an explicit ZIP path to test another archive; set `EXPECTED_SHA256` to require its digest. CI runs the suite against the built ZIP, while stable promotion runs it against the exact downloaded public ZIP. Docker builds a reusable Fedora 45 image with GNOME Shell and the native `libsoup3` Soup 3 typelib; the runtime has no network, host display, host bus, host home or Docker socket. It mounts the archive and test scripts read-only, starts a disposable system bus and runs Shell unprivileged. The suite drives GNOME 51's actual Overview entry/results and checks native ordering, Russian and Ukrainian layout conversion, a real XKB variant, typo plus layout correction, source and preference changes, rapid edits, policy filtering at the provider boundary, lifecycle restoration and paired latency samples. Required case and timing markers fail closed. Fedora packages can change on a fresh build. Policy filtering uses an explicit reversible test fixture, not an external parental-control service or real account profile. This does not establish Bluefin, physical-input or host acceptance. Do not run the image entrypoint directly on a host: it changes container-only system files. A rootless container engine can be used with equivalent isolation, but the provided command requires Docker.

For optional profiling, `npm run benchmark` after a build measures the pure conversion code, not Shell latency. For runtime investigation, use the diagnostics command in the session being examined; journal output may contain private information, so review it before sharing. For a real GNOME 51 host, perform the [runtime validation](../CONTRIBUTING.md#runtime-validation), including latency, layout changes and parental controls. See GNOME 51's [application search provider](https://github.com/GNOME/gnome-shell/blob/51.0/js/ui/appDisplay.js), [test tool](https://github.com/GNOME/gnome-shell/blob/51.0/src/gnome-shell-test-tool.in) and [scripting API](https://github.com/GNOME/gnome-shell/blob/51.0/js/ui/scripting.js). The container approach follows [Dash Suggestions](https://github.com/Vyachean/gnome-extension-dash-suggestions/blob/main/docs/shell-testing.md); status and log diagnostics follow [UUPD](https://github.com/Vyachean/uupd-indicator/tree/main/scripts).
