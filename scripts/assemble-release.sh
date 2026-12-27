#!/usr/bin/env bash
# Assemble the exact same release assets in preflight and publishing.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
[[ $# == 2 ]]
tag=$1
out=$2
[[ "$tag" =~ ^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]
[[ ! -e "$out" ]]
commit=$(git rev-parse HEAD)
mkdir -p "$out"
asset=transcode-appsearch.shell-extension.zip
cp "dist/$asset" "$out/"
cp transcode-appsearch-update.sh LICENSE.updater "$out/"
hash=$(sha256sum "$out/$asset")
unzip -p "$out/$asset" metadata.json | jq -e --arg tag "$tag" --arg commit "$commit" --arg hash "${hash%% *}" --arg asset "$asset" '
  select(.uuid == "transcode-appsearch@vyachean.github.io" and ("v" + .["version-name"]) == $tag)
  | {uuid,"version-name","shell-version","settings-schema",repository:"Vyachean/gnome-extension-transcode-searchapp",tag:$tag,commit:$commit,asset:$asset,sha256:$hash}
' > "$out/release.json"
git archive --format=tar.gz --prefix="transcode-appsearch-$tag/" --output="$out/transcode-appsearch-$tag-source.tar.gz" "$commit"
cat > "$out/RELEASE-NOTES.md" <<EOF
## Install $tag

Independent GitHub distribution. AI-assisted development; inspect the source and installer before executing. This is a test release until real GNOME 51 acceptance of this exact ZIP.

### Changes in v0.2.3

- Retained the existing 600 layouts; improved generated-code readability and made the upstream source pin reproducible.
- Added an explicit native Soup update check in preferences to replace curl, with bounded diagnostics and no background network requests.
- The merged changes passed isolated GNOME Shell 51 acceptance before this release; stable promotion still requires acceptance of this exact ZIP.

### Changes in v0.2.2

- Partial enable failures now roll back acquired signal subscriptions and search overrides; disable restores the owned search method, retires callbacks and releases cached search state.
- Automated validation now includes GNOME Shell 51 native-search smoke coverage, including repeated enable/disable cleanup. This does not establish real-host acceptance.

For normal stable installations and updates, use [Extstream](https://github.com/Vyachean/extstream). This prerelease is intended for explicit testing with the standalone helper below.

Download the installer:

\`\`\`bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "\$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/download/$tag/transcode-appsearch-update.sh && mv -- "\$HOME/transcode-appsearch-update.sh.download" "\$HOME/transcode-appsearch-update.sh"
\`\`\`

Install for the first time:


\`\`\`bash
bash "\$HOME/transcode-appsearch-update.sh" install --tag $tag
\`\`\`

Upgrade an existing installation using the helper downloaded above (including v0.1.0):

\`\`\`bash
bash "\$HOME/transcode-appsearch-update.sh" update --tag $tag --reinstall
\`\`\`

Log out and back in, then enable the extension:

\`\`\`bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
\`\`\`

[Installation, rollback, checksums and trust model](https://github.com/Vyachean/gnome-extension-transcode-searchapp/blob/master/docs/installation.md).
EOF
(cd "$out"; sha256sum -- ./* > SHA256SUMS; sha256sum -c SHA256SUMS)
