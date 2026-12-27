"""Generate and verify compact physical key maps using libxkbcommon."""

import ctypes as c
import json
import os
import re
import xml.etree.ElementTree as ET
from collections.abc import Iterator
from pathlib import Path
from typing import Any, Protocol, cast

ROOT = Path(__file__).resolve().parents[1]
XKB = c.CDLL(os.environ.get("TRANSCODE_XKB_LIBRARY", "libxkbcommon.so.0"))
POSITION = re.compile(r"(?:A[EDCB][0-9]{2}|TLDE|BKSL|LSGT)\Z")
MISSING = "\0"
type Layout = dict[str, str]


class RuleNames(c.Structure):
    _fields_ = [(name, c.c_char_p) for name in ("rules", "model", "layout", "variant", "options")]


# ctypes is a dynamic FFI; its signatures and return values are checked here.
class ForeignFunction(Protocol):
    argtypes: list[type[Any]]
    restype: type[Any] | None

    def __call__(self, *args: object) -> Any: ...


def api(name: str, args: list[type[Any]], result: type[Any] | None) -> ForeignFunction:
    fn = cast(ForeignFunction, getattr(XKB, name))
    fn.argtypes = args
    fn.restype = result
    return fn


ptr = c.c_void_p
uint = c.c_uint32
context_new = api("xkb_context_new", [c.c_int], ptr)
context_unref = api("xkb_context_unref", [ptr], None)
include_path_append = api("xkb_context_include_path_append", [ptr, c.c_char_p], c.c_int)
set_log_level = api("xkb_context_set_log_level", [ptr, c.c_int], None)
keymap_new = api("xkb_keymap_new_from_names", [ptr, c.POINTER(RuleNames), c.c_int], ptr)
keymap_unref = api("xkb_keymap_unref", [ptr], None)
min_code = api("xkb_keymap_min_keycode", [ptr], uint)
max_code = api("xkb_keymap_max_keycode", [ptr], uint)
key_name = api("xkb_keymap_key_get_name", [ptr, uint], c.c_char_p)
state_new = api("xkb_state_new", [ptr], ptr)
state_unref = api("xkb_state_unref", [ptr], None)
mod_index = api("xkb_keymap_mod_get_index", [ptr, c.c_char_p], uint)
state_update = api("xkb_state_update_mask", [ptr, uint, uint, uint, uint, uint, uint], uint)
state_symbol = api("xkb_state_key_get_one_sym", [ptr, uint], uint)
to_unicode = api("xkb_keysym_to_utf32", [uint], uint)


def config_root() -> Path:
    configured = os.environ.get("XKB_CONFIG_ROOT")
    if configured:
        return Path(configured)
    legacy = Path("/usr/share/X11/xkb")
    return (
        legacy if (legacy / "rules/evdev.xml").exists() else Path("/usr/share/xkeyboard-config-2")
    )


def layout_pairs(root: Path) -> Iterator[tuple[str, str]]:
    registry = root / "rules/evdev.xml"
    tree = ET.parse(registry)
    for layout in tree.findall("./layoutList/layout"):
        name = layout.findtext("configItem/name")
        if not name:
            continue
        yield name, ""
        for variant in layout.findall("./variantList/variant/configItem/name"):
            if variant.text:
                yield name, variant.text


def extract(context: int, layout: str, variant: str) -> Layout | None:
    rules = RuleNames(b"evdev", b"pc105", layout.encode(), variant.encode(), b"")
    keymap = cast(int | None, keymap_new(context, c.byref(rules), 0))
    if keymap is None:
        return None
    try:
        state = cast(int | None, state_new(keymap))
        if state is None:
            raise RuntimeError("Could not create XKB state")
        try:
            shift = int(mod_index(keymap, b"Shift"))
            if not 0 <= shift < 32:
                raise RuntimeError("XKB Shift modifier unavailable")
            positions: Layout = {}
            for level, mask in enumerate((0, 1 << shift)):
                state_update(state, mask, 0, 0, 0, 0, 0)
                for code in range(int(min_code(keymap)), int(max_code(keymap)) + 1):
                    raw_name = cast(bytes | None, key_name(keymap, code))
                    if not raw_name:
                        continue
                    name = raw_name.decode("ascii")
                    if not POSITION.fullmatch(name):
                        continue
                    value = int(to_unicode(int(state_symbol(state, code))))
                    if value and chr(value).isprintable():
                        positions[f"{name}:{level}"] = chr(value)
            return positions
        finally:
            state_unref(state)
    finally:
        keymap_unref(keymap)


def encode(layouts: dict[str, Layout]) -> tuple[list[str], dict[str, str]]:
    positions = sorted({position for layout in layouts.values() for position in layout})
    compact = {
        name: "".join(layout.get(position, MISSING) for position in positions)
        for name, layout in layouts.items()
    }
    for name, text in compact.items():
        if len(text) != len(positions):
            raise ValueError(f"Wrong encoded length: {name}")
        decoded = {
            position: char
            for position, char in zip(positions, text, strict=True)
            if char != MISSING
        }
        if decoded != layouts[name]:
            raise ValueError(f"Round-trip mismatch: {name}")
    return positions, compact


def js_string(value: str, width: int = 80) -> str:
    encoded = json.dumps(value, ensure_ascii=True)[1:-1]
    tokens = re.findall(r"\\u[0-9a-fA-F]{4}|\\.|[^\\]", encoded)
    chunks: list[str] = []
    current = ""
    for token in tokens:
        if len(current) + len(token) > width and current:
            chunks.append(current)
            current = ""
        current += token
    chunks.append(current)
    return "(\n" + " +\n".join(f'        "{chunk}"' for chunk in chunks) + "\n    )"


def format_layouts(compact: dict[str, str]) -> str:
    rows = [
        f"    {json.dumps(name)}: {js_string(value)}," for name, value in sorted(compact.items())
    ]
    return "{\n" + "\n".join(rows) + "\n}"


def main() -> None:
    root = config_root()
    # NO_DEFAULT_INCLUDES | NO_ENVIRONMENT_NAMES: ignore user and host overrides.
    context = cast(int | None, context_new(3))
    if context is None:
        raise RuntimeError("Could not initialize libxkbcommon")
    layouts: dict[str, Layout] = {}
    failed: list[str] = []
    try:
        if not include_path_append(context, os.fsencode(root)):
            raise RuntimeError(f"Cannot add XKB include path: {root}")
        set_log_level(context, 10)
        for layout, variant in layout_pairs(root):
            identifier = f"{layout}+{variant}" if variant else layout
            positions = extract(context, layout, variant)
            if positions:
                layouts[identifier] = positions
            else:
                failed.append(identifier)
    finally:
        context_unref(context)
    required = ("us", "ru", "ua", "ru+phonetic", "de", "fr", "ge")
    if any(identifier not in layouts for identifier in required):
        raise RuntimeError("Required XKB layouts are missing")
    unexpected = set(failed) - {"custom"}
    if unexpected:
        raise RuntimeError(f"Unexpected failed layouts: {sorted(unexpected)}")
    positions_list, compact = encode(layouts)
    encoded = format_layouts(compact)
    generated = ROOT / "src/layouts.generated.ts"
    positions_json = json.dumps(positions_list, ensure_ascii=True, indent=4)
    generated.write_text(
        "// Generated by scripts/generate-layouts.py; do not edit.\n"
        'import type { EncodedLayouts } from "./layouts.js";\n'
        f"export const positions: readonly string[] = {positions_json};\n"
        f"export const encodedLayouts: EncodedLayouts = {encoded};\n",
        encoding="utf-8",
    )
    print(f"Generated and round-trip verified {len(layouts)} layouts; skipped: {failed}")


if __name__ == "__main__":
    main()
