# Architecture

Four handwritten Shell runtime modules, plus separate preferences UI:

- `extension.ts`: read system input sources, connect settings and catalog invalidation signals, install one owned override and restore it on disable.
- `layouts.ts`: decode selected layouts, build directional maps, lazily yield unique converted queries. No inverted index or persistent query cache.
- `fuzzy.ts`: one-edit Unicode matching against a lazily cached application-name catalog.
- `search.ts`: native-first bounded fallback using the original GNOME application provider.

`layouts.generated.ts` is static build-time XKB data, checked in and readable one layout per line. The separate XKB verification workflow reproduces it from pinned upstream sources. The Shell runtime requires no XKB library, Node, Python, subprocess or network access.

## Search policy

Call the native GNOME 51 provider first. If it returns any application ID, return native results unchanged. Otherwise try at most three distinct corrected queries and stop on the first with application matches. Append those application IDs after the original native results, ignoring converted system actions. This preserves native parental controls and per-query ranking. It avoids artificial second-place ranking and prevents a successful native search from invoking the native provider again.

Only when both native and layout-corrected searches fail, score original and attempted corrected terms with bounded one-edit OSA. Match name/display name (not descriptions or keywords); short terms are exact/prefix only. Cap query length at 128 UTF-16 units, terms at eight, and results at six. Check current parental controls and app existence on every accepted hit. The installed-changed signal invalidates the catalog; disable disconnects it and drops the catalog. No disk cache or runtime dependencies. Both search modes default to enabled, are independently configurable and changes invalidate in-flight requests. Do not enable Fuzzy App Search alongside this extension.

The cap is a deliberate performance policy, not a guarantee of finding every possible correction. A false-positive native application result can suppress a correction; with many layouts the correct candidate can be outside the cap. Configured source order and US-first target order are deterministic. No active-source heuristics are introduced.

## Lifecycle and costs

The three subscriptions are changed::sources, preferences changed and installed-changed; the key is read after connection (GSettings requirement). Maps are rebuilt on source changes; only selected layouts are decoded. With n selected sources, at most n(n-1) directional maps are built, with no secondary character index. Idle behavior has no polling or scheduled work. A single nullable maps reference invalidates pending corrections on disable or settings changes. The original method is restored only when the extension owns the override; if a foreign wrapper retains it, the disabled wrapper delegates without retaining maps or the app catalog. Arbitrary extension conflicts cannot be completely prevented.

The native search does synchronous work in the Shell process; awaiting its result does not move that work off-thread. There are at most four native calls per search (one normal and up to three fallback calls). Node conversion benchmarks do not measure full GNOME latency.

## Layout coverage

Default pc105 model, no XKB options, actual base and Shift states. Single Unicode characters only, no IBus composition, custom data or higher modifiers. Ambiguous mappings (including missing target positions) are dropped. Generation and tests verify round-trips across all bundled layouts.

References:
- https://gjs.guide/extensions/review-guidelines/review-guidelines.html
- https://docs.gtk.org/gio/signal.Settings.changed.html
- https://github.com/GNOME/gnome-shell/blob/51.0/js/ui/appDisplay.js
- https://github.com/GNOME/gnome-shell/blob/51.0/js/extensions/extension.js

Preferences run in the GNOME Extensions preferences process using GTK4/Libadwaita and GSettings; gettext catalogs are compiled at build time. Update checks run only after explicit user interaction and never install code. The Shell process performs no networking.
