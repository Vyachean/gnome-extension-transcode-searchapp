"""Exercise the standalone helper against the real packaged ZIP and mocked GNOME/GitHub."""
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parent.parent
UUID = "transcode-appsearch@vyachean.github.io"
LEGACY = "transcode-appsearch@k.kubusha@gmail.com"
ASSET = "transcode-appsearch.shell-extension.zip"
DATA = (ROOT / "dist" / ASSET).read_bytes()
with zipfile.ZipFile(io.BytesIO(DATA)) as archive:
    META = json.loads(archive.read("metadata.json"))
VERSION = META["version-name"]
PARTS = [int(n) for n in VERSION.split(".")]
NEXT = ".".join(map(str, [*PARTS[:-1], PARTS[-1] + 1]))

def digest(data):
    return hashlib.sha256(data).hexdigest()

def modified(changes=None, extra=None, omit=None, replace=None):
    out = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(DATA)) as old, zipfile.ZipFile(out, "w") as new:
        for info in old.infolist():
            if info.filename == omit:
                continue
            data = old.read(info)
            if info.filename == "metadata.json" and changes:
                data = json.dumps({**META, **changes}).encode()
            if replace and info.filename in replace:
                data = replace[info.filename]
            new.writestr(info, data)
        if extra:
            new.writestr(*extra)
    return out.getvalue()

class Tests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.home = Path(self.tmp.name)
        self.target = self.home / "data/gnome-shell/extensions" / UUID
        self.bin = self.home / "bin"
        self.bin.mkdir()
        self.state = self.home / "enabled"
        self.state.write_text("")
        self.env = {**os.environ, "HOME": str(self.home), "XDG_DATA_HOME": str(self.home / "data"),
                    "PATH": str(self.bin) + ":" + os.environ["PATH"], "TEST_HOME": str(self.home)}
        self.stub("gnome-shell", 'echo "GNOME Shell 51.1"\n')
        self.stub("gnome-extensions", """case "$1" in
list) cat "$TEST_HOME/enabled";;
disable) : >"$TEST_HOME/enabled";;
enable)
  if [ -e "$TEST_HOME/fail-enable" ]; then rm "$TEST_HOME/fail-enable"; exit 1; fi
  printf '%s\\n' "$2" >"$TEST_HOME/enabled";;
*) exit 1;;
esac
""")
        self.stub("curl", """dest=
while [ "$#" -gt 0 ]; do
  case "$1" in -o) dest=$2; shift 2;; --) shift; break;; *) shift;; esac
done
case "$1" in
*/releases/latest|*/releases/tags/*) cp "$TEST_HOME/latest.json" "$dest";;
*/release.json) cp "$TEST_HOME/manifest.json" "$dest";;
*.shell-extension.zip) cp "$TEST_HOME/remote.zip" "$dest";;
*) exit 1;;
esac
printf '200\\n'
""")

    def stub(self, name, content):
        p = self.bin / name
        p.write_text("#!/bin/bash\nset -eu\n" + content)
        p.chmod(0o755)

    def run_helper(self, *args, ok=True):
        p = subprocess.run(["bash", str(ROOT / "transcode-appsearch-update.sh"), *args],
                           env=self.env, text=True, capture_output=True, timeout=60)
        self.assertEqual(p.returncode == 0, ok, p.stdout + p.stderr)
        return p

    def local(self, data=DATA, action="install", ok=True, checksum=None):
        p = self.home / "local.zip"
        p.write_bytes(data)
        return self.run_helper(action, "--zip", str(p), "--sha256", checksum or digest(data), ok=ok)

    def version(self):
        return json.loads((self.target / "metadata.json").read_text())["version-name"]

    def newer(self):
        return modified({"version-name": NEXT})

    def test_install_update_rollback_uninstall(self):
        self.local()
        self.assertEqual(self.version(), VERSION)
        self.local()
        self.assertEqual(self.state.read_text(), "")
        self.local(self.newer(), "update")
        self.assertEqual(self.version(), NEXT)
        self.local(DATA, "update", ok=False)
        self.state.write_text(UUID + "\n")
        self.run_helper("rollback")
        self.assertEqual(self.version(), VERSION)
        self.assertEqual(self.state.read_text(), UUID + "\n")
        self.run_helper("uninstall")
        self.assertFalse(self.target.exists())

    def test_bad_archive_and_conflicts(self):
        for data in (modified({"uuid": "wrong"}), modified({"shell-version": ["50"]}),
                     modified(extra=("../evil", "bad")), modified(extra=("evil.sh", "bad")),
                     modified(omit="fuzzy.js"), modified(omit="prefs.js"),
                     modified(omit="schemas/org.gnome.shell.extensions.transcode-appsearch.gschema.xml"),
                     modified(extra=("locale/../LC_MESSAGES/transcode-appsearch.mo", "bad"))):
            self.local(data, ok=False)
        self.local(checksum="0" * 64, ok=False)
        for uuid in (LEGACY, "gnome-fuzzy-app-search@gnome-shell-extensions.Czarlie.gitlab.com"):
            self.state.write_text(uuid + "\n")
            self.local(ok=False)
        self.assertFalse(self.target.exists())

    def test_invalid_schema_does_not_replace_installation(self):
        self.local()
        self.state.write_text(UUID + "\n")
        schema_path = "schemas/org.gnome.shell.extensions.transcode-appsearch.gschema.xml"
        with zipfile.ZipFile(io.BytesIO(DATA)) as archive:
            schema = archive.read(schema_path)
        for bad in (
            schema.replace(b'name="layout-search"', b'name="wrong-key"'),
            schema.replace(b'id="org.gnome.shell.extensions.transcode-appsearch"', b'id="org.example.wrong"'),
            schema.replace(b'path="/org/gnome/shell/extensions/transcode-appsearch/"', b'path="/org/example/wrong/"'),
            schema.replace(b'<default>true</default>', b'<default>false</default>'),
        ):
            self.local(modified({"version-name": NEXT}, replace={schema_path: bad}), "update", ok=False)
            self.assertEqual(self.version(), VERSION)
            self.assertEqual(self.state.read_text(), UUID + "\n")

    def test_same_version_reinstall(self):
        self.local()
        marker = self.target / "marker"
        marker.write_text("CI build")
        self.local()
        self.assertTrue(marker.exists())
        self.run_helper("update", "--reinstall", "--zip", str(self.home / "local.zip"),
                        "--sha256", digest(DATA))
        self.assertFalse(marker.exists())
        self.run_helper("rollback")
        self.assertEqual(marker.read_text(), "CI build")

    def test_failed_enable_restores_previous_files(self):
        self.local()
        self.state.write_text(UUID + "\n")
        (self.target / "marker").write_text("original")
        (self.home / "fail-enable").touch()
        self.local(self.newer(), "update", ok=False)
        self.assertEqual(self.state.read_text(), UUID + "\n")
        self.assertEqual(self.version(), VERSION)
        self.assertEqual((self.target / "marker").read_text(), "original")

    def test_interrupted_transaction(self):
        self.local()
        self.state.write_text(UUID + "\n")
        self.stub("mv", """case "$*" in
*/transaction.*/new* )
  if [ ! -e "$TEST_HOME/interrupted" ]; then
    touch "$TEST_HOME/interrupted"
    /usr/bin/mv "$@"
    kill -KILL "$PPID"
    exit 0
  fi;;
esac
exec /usr/bin/mv "$@"
""")
        self.local(self.newer(), "update", ok=False)
        self.assertTrue((self.home / "interrupted").exists())
        self.run_helper("check", ok=False)
        self.run_helper("recover")
        self.assertEqual(self.version(), VERSION)
        self.assertEqual(self.state.read_text(), UUID + "\n")

    def test_migrate_schema_free_release_and_rollback(self):
        previous = os.environ.get("PREVIOUS_RELEASE_ZIP")
        if previous is None:
            self.skipTest("Set PREVIOUS_RELEASE_ZIP to the published v0.1.0 archive")
        previous_data = Path(previous).read_bytes()
        self.assertEqual(digest(previous_data), "ab8bbb50e2e256ee96773eb594c6c88f577b22cc08ea99ab2f3e882c5f89cf19")
        self.local(previous_data)
        self.assertEqual(self.version(), "0.1.0")
        self.local(DATA, "update")
        self.assertEqual(self.version(), VERSION)
        self.assertTrue((self.target / "schemas/gschemas.compiled").is_file())
        self.assertTrue((self.target / "locale/ru/LC_MESSAGES/transcode-appsearch.mo").is_file())
        self.run_helper("rollback")
        self.assertEqual(self.version(), "0.1.0")
        self.assertFalse((self.target / "schemas").exists())

    def test_upgrade_preferences_release_and_rollback(self):
        previous = os.environ.get("PREFERENCES_RELEASE_ZIP")
        if previous is None:
            self.skipTest("Set PREFERENCES_RELEASE_ZIP to the published v0.2.0 archive")
        previous_data = Path(previous).read_bytes()
        self.assertEqual(digest(previous_data), "7518fcb4a5db3c7f423b3b6ef609fc187b92daa1f7764a7fd6d675e1ae89dde0")
        self.local(previous_data)
        self.assertEqual(self.version(), "0.2.0")
        self.state.write_text(UUID + "\n")
        env = {**self.env, "XDG_CONFIG_HOME": str(self.home / "config"), "GSETTINGS_BACKEND": "keyfile"}
        cmd = ["gsettings", "--schemadir", str(self.target / "schemas")]
        schema = "org.gnome.shell.extensions.transcode-appsearch"
        subprocess.run([*cmd, "set", schema, "layout-search", "false"], env=env, check=True)
        for action, version in (("update", VERSION), ("rollback", "0.2.0"), ("update", VERSION)):
            if action == "update":
                self.local(DATA, "update")
            else:
                self.run_helper("rollback")
            self.assertEqual(self.version(), version)
            self.assertEqual(self.state.read_text(), UUID + "\n")
            self.assertEqual(subprocess.check_output([*cmd, "get", schema, "layout-search"], env=env, text=True).strip(), "false")
            self.assertEqual(subprocess.check_output([*cmd, "get", schema, "typo-search"], env=env, text=True).strip(), "true")

    def test_online(self):
        repo = "Vyachean/gnome-extension-transcode-searchapp"
        tag = f"v{VERSION}"
        latest = {"draft": False, "prerelease": False, "tag_name": tag,
                  "assets": [{"name": n, "browser_download_url": f"https://github.com/{repo}/releases/download/{tag}/{n}"}
                             for n in ("release.json", ASSET)]}
        manifest = {**META, "repository": repo, "tag": tag, "commit": "a"*40, "asset": ASSET, "sha256": digest(DATA)}
        (self.home / "latest.json").write_text(json.dumps(latest))
        (self.home / "manifest.json").write_text(json.dumps(manifest))
        (self.home / "remote.zip").write_bytes(DATA)
        self.assertIn("Update available", self.run_helper("check").stdout)
        self.run_helper("install")
        self.assertEqual(self.version(), VERSION)
        self.assertIn("No newer release", self.run_helper("check").stdout)
        latest["prerelease"] = True
        (self.home / "latest.json").write_text(json.dumps(latest))
        self.run_helper("check", ok=False)
        self.assertIn("Selected prerelease", self.run_helper("check", "--tag", tag).stdout)
        self.run_helper("update", "--tag", tag, "--reinstall")
        self.run_helper("check", "--tag", "../invalid", ok=False)
        latest["draft"] = True
        (self.home / "latest.json").write_text(json.dumps(latest))
        self.run_helper("check", "--tag", tag, ok=False)

if __name__ == "__main__":
    unittest.main()
