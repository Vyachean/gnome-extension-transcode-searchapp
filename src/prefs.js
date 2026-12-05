import Adw from "gi://Adw";
import Gio from "gi://Gio";
import { ExtensionPreferences } from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

export default class TranscodeAppSearchPreferences extends ExtensionPreferences {
  fillPreferencesWindow(window) {
    window._settings = this.getSettings();

    const page = new Adw.PreferencesPage();
    const group = new Adw.PreferencesGroup();

    page.add(group);
    window.add(page);

    const cyrillicToLatinRow = new Adw.SwitchRow({
      title: "Search Latin app names from Cyrillic keyboard input",
      subtitle:
        "Helps find Latin application names when the query was typed with a Cyrillic keyboard layout.",
    });
    group.add(cyrillicToLatinRow);
    window._settings.bind(
      "enable-cyrillic-to-latin",
      cyrillicToLatinRow,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    );

    const latinToCyrillicRow = new Adw.SwitchRow({
      title: "Search Cyrillic app names from Latin keyboard input",
      subtitle:
        "Helps find Cyrillic application names when the query was typed with a Latin keyboard layout.",
    });
    group.add(latinToCyrillicRow);
    window._settings.bind(
      "enable-latin-to-cyrillic",
      latinToCyrillicRow,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    );

    const phoneticLayoutRow = new Adw.SwitchRow({
      title: "Enable phonetic Cyrillic layout support",
      subtitle: "Adds support for phonetic Cyrillic keyboard layout mappings.",
    });
    group.add(phoneticLayoutRow);
    window._settings.bind(
      "enable-phonetic-layout",
      phoneticLayoutRow,
      "active",
      Gio.SettingsBindFlags.DEFAULT,
    );
  }
}
