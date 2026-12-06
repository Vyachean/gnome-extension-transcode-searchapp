// Test-only substitute for the GNOME Shell preferences resource.
// The extension's own compiled prefs.js, GTK4, Adwaita and gettext are real.
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gettext from "gettext";

const domain = "transcode-appsearch";
Gettext.bindtextdomain(domain, GLib.build_filenamev([GLib.get_current_dir(), "build", "locale"]));

export function gettext(message) {
  return Gettext.dgettext(domain, message);
}

export class ExtensionPreferences {
  constructor(metadata) {
    this.metadata = metadata;
  }
  getSettings() {
    const directory = GLib.build_filenamev([GLib.get_current_dir(), "build", "schemas"]);
    const source = Gio.SettingsSchemaSource.new_from_directory(directory, Gio.SettingsSchemaSource.get_default(), false);
    return new Gio.Settings({ settings_schema: source.lookup("org.gnome.shell.extensions.transcode-appsearch", false) });
  }
}
