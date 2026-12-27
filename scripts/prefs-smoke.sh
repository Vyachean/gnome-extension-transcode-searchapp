#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -keyout "$fixture/key.pem" -out "$fixture/cert.pem" \
  -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' >/dev/null 2>&1
glib-compile-resources --sourcedir=tests/prefs-fixture --target=build/prefs-test.gresource tests/prefs-fixture/resources.xml
LC_ALL=en_US.UTF-8 GSETTINGS_BACKEND=memory G_DEBUG=fatal-criticals \
  PREFS_TLS_CERT="$fixture/cert.pem" PREFS_TLS_KEY="$fixture/key.pem" \
  GDK_BACKEND=x11 GTK_A11Y=none GSK_RENDERER=cairo \
  timeout 25s xvfb-run -a -s '-screen 0 1024x768x24' gjs -m tests/prefs-transport-smoke.js
for lang in en_GB ru de ar fa he ug ur zh_CN ja; do
  LC_ALL=en_US.UTF-8 LANGUAGE="$lang" GSETTINGS_BACKEND=memory G_DEBUG=fatal-criticals \
    PREFS_TLS_CERT="$fixture/cert.pem" PREFS_TLS_KEY="$fixture/key.pem" \
    GDK_BACKEND=x11 GTK_A11Y=none GSK_RENDERER=cairo \
    timeout 20s xvfb-run -a -s '-screen 0 1024x768x24' gjs -m tests/prefs-smoke.js
done
