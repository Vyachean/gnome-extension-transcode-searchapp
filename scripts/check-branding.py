#!/usr/bin/env python3
"""Validate the canonical SVG branding assets and README references."""

import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SVG = "{http://www.w3.org/2000/svg}"


def load(name: str) -> ET.Element:
    path = ROOT / "docs/assets" / name
    root = ET.parse(path).getroot()
    assert root.tag == f"{SVG}svg", f"{path}: expected SVG root"
    assert root.attrib.get("viewBox"), f"{path}: missing viewBox"
    return root


primary = load("logo.svg")
symbolic = load("logo-symbolic.svg")
assert primary.attrib["viewBox"] == "0 0 128 128"
assert symbolic.attrib["viewBox"] == "0 0 16 16"
assert symbolic.find(f"{SVG}g") is not None
group = symbolic.find(f"{SVG}g")
assert group is not None
assert group.attrib.get("stroke") == "currentColor", "symbolic SVG must use theme color"
assert group.attrib.get("fill") == "none"
assert group.attrib.get("stroke-linecap") == "round"
assert group.attrib.get("stroke-linejoin") == "round"

readmes = [ROOT / "README.md", *sorted((ROOT / "docs/readme").glob("*.md"))]
for readme in readmes:
    text = readme.read_text(encoding="utf-8")
    expected = "docs/assets/logo.svg" if readme.parent == ROOT else "../assets/logo.svg"
    assert f'src="{expected}"' in text, f"{readme}: missing canonical primary logo"

print(f"Validated primary and symbolic SVG assets and {len(readmes)} README references")
