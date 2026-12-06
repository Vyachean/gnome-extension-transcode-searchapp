#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
glib-compile-resources --sourcedir=tests/prefs-fixture --target=build/prefs-test.gresource tests/prefs-fixture/resources.xml
for lang in en_GB ru de ar fa he ug ur zh_CN ja; do
  LC_ALL=en_US.UTF-8 LANGUAGE="$lang" GSETTINGS_BACKEND=memory G_DEBUG=fatal-criticals \
    GDK_BACKEND=x11 GTK_A11Y=none GSK_RENDERER=cairo \
    timeout 20s xvfb-run -a -s '-screen 0 1024x768x24' gjs -m tests/prefs-smoke.js
done
