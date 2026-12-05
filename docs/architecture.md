# Search architecture and review

## Decision

Use one small GNOME provider wrapper, a pure TypeScript conversion module, and layout data generated at build time using libxkbcommon and xkeyboard-config. The shell process has no additional native dependencies or subprocesses.

The GNOME 51 AppSearchProvider uses Shell.AppSystem.search and parental-control filtering. Calling the original provider for each distinct converted query preserves both instead of reimplementing filtering. Converted system-action IDs are dropped. Preserve native first result and native relative ordering; reserve the second result for the highest-ranked distinct converted application when present. This intentionally trades one visible native slot for a correction.

The Mutter 51 MetaKeymapDescription public interface provides keymap construction but not enumeration of Unicode values for arbitrary layouts from GJS. Parsing XKB symbols manually would duplicate XKB rules, includes, overrides, and variants. Compiling maps with XKB at build time is simpler for runtime and more complete than manual tables.

## Costs and limitations

Only configured XKB sources and US fallback are selected. The bundled database stores shared physical positions and compact character strings; only selected layouts are decoded. Directional maps and an inverted character-to-map index are constructed once on enable and on a change to the input sources. Query-time work is proportional to the length of the query and the number of selected directional maps. For n selected layouts, up to n(n-1) maps are possible. Only maps that can actually change at least one query character are evaluated, in original order. Identical converted queries are deduplicated. A Node microbenchmark measures conversion and initialization with 2, 5 and 10 layouts; it does not measure native GNOME search latency or GJS memory.

Ambiguous mappings are discarded rather than selecting a physical position arbitrarily. The generator reads actual XKB base and Shift states (not numeric levels), verifies the complete encoding round-trip for every layout and fails on unexpected missing layouts. Only base and Shift, single Unicode characters, and common physical key positions are covered. No IBus composition or custom layouts absent from the build database. The build uses the pinned upstream XKB sources; the default pc105 model and empty options do not reproduce arbitrary user-defined XKB options or hardware-specific mappings.

The provider override uses a private GNOME Shell interface and is not guaranteed to compose with arbitrary other extensions patching the same method. Disable restores the original only when the wrapper still owns the method; otherwise it becomes a pass-through. GNOME 51 runtime tests remain necessary.

References:
- https://github.com/GNOME/gnome-shell/blob/51.0/js/ui/appDisplay.js
- https://github.com/GNOME/mutter/blob/51.0/src/meta/meta-keymap-description.h
- https://gjs.guide/extensions/development/typescript.html
- https://xkbcommon.org/doc/current/

Only the explicit XKB data root is loaded by the generator; user include paths and environment overrides are excluded. A source character with conflicting target positions, including a missing target position, is not converted. Unit tests exercise the ownership-aware method restore and the fallback when a foreign extension has replaced the method. GJS smoke tests exercise the compiled conversion and merge code, not a running GNOME Shell session.
