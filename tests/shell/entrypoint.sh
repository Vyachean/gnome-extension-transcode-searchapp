#!/usr/bin/env bash
# Adapted from Dash Suggestions' disposable GNOME 51 harness (GPL-3.0-or-later).
set -euo pipefail
printf '[Desktop Entry]\nType=Application\nName=Transcodefixture\nExec=/usr/bin/true\n' > /usr/share/applications/transcode-fixture.desktop
printf '[Desktop Entry]\nType=Application\nName=Transcode Firefox Fixture\nExec=/usr/bin/true\n' > /usr/share/applications/transcode-fixture-firefox.desktop
printf '[Desktop Entry]\nType=Application\nName=Transcode Firefox Friends\nExec=/usr/bin/true\n' > /usr/share/applications/transcode-fixture-friends.desktop
printf '[Desktop Entry]\nType=Application\nName=Зміст\nExec=/usr/bin/true\n' > /usr/share/applications/transcode-fixture-uk.desktop
printf '[Desktop Entry]\nType=Application\nName=Fable\nExec=/usr/bin/true\n' > /usr/share/applications/transcode-fixture-variant.desktop
install -d -m 0755 /run/dbus
dbus-uuidgen --ensure=/etc/machine-id
dbus-daemon --system --fork --nopidfile
export DBUS_SYSTEM_BUS_ADDRESS=unix:path=/run/dbus/system_bus_socket
# Only inside this disposable container: select GNOME's dummy logind backend.
test "$(cat /proc/1/comm)" != systemd
if [[ -d /run/systemd/seats ]]; then rmdir /run/systemd/seats; fi
test ! -e /run/systemd/seats
exec runuser -u shelltest -- bash /test/run.sh
