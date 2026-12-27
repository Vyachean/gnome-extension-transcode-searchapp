import Adw from "gi://Adw";
import Gio from "gi://Gio";
import Gtk from "gi://Gtk";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";
import { type ReleaseResult, checkCompatibility, parseRelease } from "./releases.js";
import { requestRelease } from "./prefs-transport.js";

const RELEASES_URL = "https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases";
const API_URL =
  "https://api.github.com/repos/Vyachean/gnome-extension-transcode-searchapp/releases/latest";
function switchRow(
  settings: Gio.Settings,
  key: string,
  title: string,
  subtitle: string,
): Adw.SwitchRow {
  const row = new Adw.SwitchRow({ subtitle, title });
  settings.bind(key, row, "active", Gio.SettingsBindFlags.DEFAULT);
  return row;
}

function releaseSubtitle(result: ReleaseResult): string {
  if (result.status === "available") {
    return _("New version available: %s").replace("%s", `\u2066${result.version}\u2069`);
  }
  if (result.status === "current") {
    return _("No newer stable release.");
  }
  if (result.status === "unavailable") {
    return _("No stable release found.");
  }
  if (result.status === "incompatible") {
    return _("The latest stable release does not support this GNOME version.");
  }
  return _("Unable to check for updates.");
}

type PreferencesWindow = Parameters<ExtensionPreferences["fillPreferencesWindow"]>[0];

export function addUpdates(
  page: Adw.PreferencesPage,
  window: PreferencesWindow,
  version: string,
  apiUrl = API_URL,
  releasesUrl = RELEASES_URL,
  request: typeof requestRelease = requestRelease,
): void {
  const group = new Adw.PreferencesGroup({ title: _("Updates") });
  const check = new Adw.ActionRow({
    subtitle: _("Contacts GitHub only when requested. Does not install updates."),
    title: _("Check for updates"),
  });
  const button = new Gtk.Button({ label: _("Check"), valign: Gtk.Align.CENTER });
  const link = new Gtk.LinkButton({
    label: _("Open"),
    uri: RELEASES_URL,
    valign: Gtk.Align.CENTER,
  });
  const project = new Adw.ActionRow({ title: _("GitHub releases") });
  project.add_suffix(link);
  check.add_suffix(button);
  group.add(new Adw.ActionRow({ subtitle: version, title: _("Installed version") }));
  group.add(check);
  group.add(project);
  page.add(group);
  let pending: Gio.Cancellable | null = null;
  let windowClosed = false;
  const run = async (): Promise<void> => {
    const cancel = new Gio.Cancellable();
    pending = cancel;
    button.sensitive = false;
    check.subtitle = _("Checking…");
    try {
      let result = parseRelease(await request(cancel, apiUrl), version);
      if (result.status === "available" && !cancel.is_cancelled()) {
        const manifest = `${releasesUrl}/download/v${result.version}/release.json`;
        result = checkCompatibility(await request(cancel, manifest), result.version);
      }
      if (cancel.is_cancelled()) {
        return;
      }
      check.subtitle = releaseSubtitle(result);
    } catch {
      if (!windowClosed) {
        check.subtitle = _("Unable to check for updates.");
      }
    } finally {
      if (!windowClosed && pending === cancel) {
        pending = null;
        button.sensitive = true;
      }
    }
  };
  button.connect("clicked", () => {
    if (pending === null) {
      run().catch(() => {
        check.subtitle = _("Unable to check for updates.");
      });
    }
  });
  window.connect("close-request", () => {
    windowClosed = true;
    pending?.cancel();
    pending = null;
    return false;
  });
}

export default class AppSearchPreferences extends ExtensionPreferences {
  public override fillPreferencesWindow(window: PreferencesWindow): Promise<void> {
    const settings = this.getSettings();
    const page = new Adw.PreferencesPage({
      icon_name: "system-search-symbolic",
      title: _("General"),
    });
    const group = new Adw.PreferencesGroup({ title: _("Application search") });
    group.add(
      switchRow(
        settings,
        "layout-search",
        _("Search across keyboard layouts"),
        _("Find apps without switching between your configured keyboard layouts."),
      ),
    );
    group.add(
      switchRow(
        settings,
        "typo-search",
        _("Search with typos"),
        _("Find Firefox even if you type “firfeox”."),
      ),
    );
    page.add(group);
    const value: unknown = this.metadata["version-name"];
    addUpdates(page, window, typeof value === "string" ? value : _("Unknown"));
    // GNOME Shell 51 provides Adw.PreferencesWindow, not PreferencesDialog.
    // oxlint-disable-next-line typescript/no-deprecated
    window.add(page);
    return Promise.resolve();
  }
}
