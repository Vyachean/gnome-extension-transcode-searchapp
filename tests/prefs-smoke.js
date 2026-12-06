import Adw from "gi://Adw?version=1";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import Gettext from "gettext";

function assert(condition, message) {
  if (!condition)
    throw new Error(message);
}

function collect(widget, type) {
  const matches = widget instanceof type ? [widget] : [];
  for (let child = widget.get_first_child(); child; child = child.get_next_sibling())
    matches.push(...collect(child, type));
  return matches;
}

function wait(ms) {
  return new Promise(resolve => GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
    resolve();
    return GLib.SOURCE_REMOVE;
  }));
}

Adw.init();
const resource = Gio.Resource.load("build/prefs-test.gresource");
Gio.resources_register(resource);
const { default: Preferences } = await import("../build/src/prefs.js");
const lang = GLib.getenv("LANGUAGE");
const rtl = ["ar", "fa", "he", "ug", "ur"].includes(lang);
Gtk.Widget.set_default_direction(rtl ? Gtk.TextDirection.RTL : Gtk.TextDirection.LTR);
const prefs = new Preferences({ "version-name": "0.2.1" });
const settings = prefs.getSettings();
const window = new Adw.PreferencesWindow({ default_width: 480, default_height: 640, search_enabled: false });
await prefs.fillPreferencesWindow(window);
window.present();
await wait(350);

const rows = collect(window, Adw.SwitchRow);
assert(rows.length === 2, "Expected two switch rows");
const translate = text => Gettext.dgettext("transcode-appsearch", text);
const layout = rows.find(row => row.title === translate("Search across keyboard layouts"));
const typo = rows.find(row => row.title === translate("Search with typos"));
assert(layout && typo, "Localized switches missing");
if (lang !== "en_GB")
  assert(layout.title !== "Search across keyboard layouts", "Locale was not loaded: " + lang);
assert(layout.get_direction() === (rtl ? Gtk.TextDirection.RTL : Gtk.TextDirection.LTR), "Wrong text direction");
assert(window.get_mapped() && layout.get_mapped() && typo.get_mapped(), "Preferences not mapped");
assert(layout.get_width() > 0 && typo.get_width() > 0, "Rows not allocated");
assert(layout.active && typo.active, "Default switches must be on");
layout.active = false;
assert(!settings.get_boolean("layout-search") && settings.get_boolean("typo-search"), "Layout switch binding failed");
settings.set_boolean("typo-search", false);
await wait(50);
assert(!typo.active, "External settings change not reflected");
settings.reset("layout-search");
settings.reset("typo-search");
await wait(50);
assert(layout.active && typo.active, "Reset not reflected");
const actions = collect(window, Adw.ActionRow);
const update = actions.find(row => row.title === translate("Check for updates"));
assert(update && collect(update, Gtk.Button).length > 0, "Update check button missing");
const links = collect(window, Gtk.LinkButton);
assert(links.some(link => link.uri === "https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases"), "GitHub link missing");
window.close();
await wait(50);
print("GTK/Adwaita preferences smoke passed: " + lang + (rtl ? " (RTL)" : " (LTR)"));
