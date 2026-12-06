import Adw from "gi://Adw";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";
import { type ReleaseResult, checkCompatibility, parseRelease } from "./releases.js";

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

function requestRelease(curl: string, cancel: Gio.Cancellable, url: string): Promise<string> {
  const child = Gio.Subprocess.new(
    [
      curl,
      "-q",
      "--silent",
      "--proto",
      "=https",
      "--location",
      "--max-redirs",
      "3",
      "--proto-redir",
      "=https",
      "--connect-timeout",
      "5",
      "--max-time",
      "10",
      "--max-filesize",
      "262144",
      "--write-out",
      String.raw`\n%{http_code}`,
      "--",
      url,
    ],
    Gio.SubprocessFlags.STDOUT_PIPE,
  );
  return new Promise((resolve, reject) => {
    const signal = cancel.connect(() => {
      child.force_exit();
    });
    child.communicate_utf8_async(null, cancel, (_source, result) => {
      cancel.disconnect(signal);
      try {
        const [ok, output] = child.communicate_utf8_finish(result);
        if (!ok || !child.get_successful() || typeof output !== "string") {
          reject(new Error("GitHub request failed"));
        } else {
          resolve(output);
        }
      } catch (error) {
        reject(error instanceof Error ? error : new Error("GitHub request failed"));
      }
    });
  });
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

function addUpdates(page: Adw.PreferencesPage, window: PreferencesWindow, version: string): void {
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
  const run = async (): Promise<void> => {
    const curl = GLib.find_program_in_path("curl");
    if (curl === null) {
      check.subtitle = _("Open GitHub releases to check for updates.");
      return;
    }
    const cancel = new Gio.Cancellable();
    pending = cancel;
    button.sensitive = false;
    check.subtitle = _("Checking…");
    try {
      let result = parseRelease(await requestRelease(curl, cancel, API_URL), version);
      if (result.status === "available" && !cancel.is_cancelled()) {
        const manifest = `${RELEASES_URL}/download/v${result.version}/release.json`;
        result = checkCompatibility(await requestRelease(curl, cancel, manifest), result.version);
      }
      if (cancel.is_cancelled()) {
        return;
      }
      check.subtitle = releaseSubtitle(result);
    } catch {
      if (!cancel.is_cancelled()) {
        check.subtitle = _("Unable to check for updates.");
      }
    } finally {
      if (!cancel.is_cancelled()) {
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
