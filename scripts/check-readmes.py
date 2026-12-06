"""Check the localized user guides without fetching external URLs."""

import json
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"\]\(([^)\s]+)\)")


def links(text: str) -> list[str]:
    return LINK.findall(text)


def main() -> None:
    readme = ROOT / "README.md"
    english = readme.read_text(encoding="utf-8")
    guides = sorted((ROOT / "docs/readme").glob("*.md"))
    locales = set((ROOT / "po/LINGUAS").read_text(encoding="utf-8").split())
    metadata = json.loads((ROOT / "src/metadata.json").read_text(encoding="utf-8"))
    uuid = metadata["uuid"]
    major = metadata["shell-version"][0]
    helper = 'bash "$HOME/transcode-appsearch-update.sh"'
    download = next(line for line in english.splitlines() if line.startswith("curl "))
    commands = [
        download,
        f"gnome-extensions enable {uuid}",
        f"gnome-extensions prefs {uuid}",
        *(
            f"{helper} {action}"
            for action in ("install", "check", "update", "rollback", "uninstall")
        ),
    ]
    advertised = [link for link in links(english) if link.startswith("docs/readme/")]
    assert len(advertised) == len(guides), "README language link count"
    assert set(advertised) == {path.relative_to(ROOT).as_posix() for path in guides}
    assert {path.stem for path in guides} <= locales, "Unknown documentation locale"
    for path in [readme, *guides]:
        text = path.read_text(encoding="utf-8")
        assert f"GNOME Shell {major}" in text, f"{path}: GNOME version"
        for command in commands:
            assert command in text, f"{path}: missing command {command}"
        assert [line for line in text.splitlines() if line.startswith("curl ")] == [download]
        if path != readme:
            assert "../../README.md" in links(text), f"{path}: missing language navigation"
    pages = [readme, *guides, ROOT / "docs/installation.md", ROOT / "docs/development.md"]
    for path in pages:
        for link in links(path.read_text(encoding="utf-8")):
            url = urlsplit(link)
            if url.scheme or url.netloc or not url.path:
                continue
            target = (path.parent / unquote(url.path)).resolve()
            assert target.is_relative_to(ROOT) and target.exists(), f"{path}: broken link {link}"
    print(f"Validated {len(guides) + 1} README versions and shared guide links")


if __name__ == "__main__":
    main()
