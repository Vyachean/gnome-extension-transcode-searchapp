import Adw from "gi://Adw";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Soup from "gi://Soup?version=3.0";
import Gtk from "gi://Gtk";
import {
  ExtensionPreferences,
  gettext as _,
} from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";
import { type ReleaseResult, checkCompatibility, parseRelease } from "./releases.js";

const RELEASES_URL = "https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases";
const API_URL =
  "https://api.github.com/repos/Vyachean/gnome-extension-transcode-searchapp/releases/latest";
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;
const MAX_RESPONSE_KIB = 256;
// oxlint-disable-next-line eslint/no-magic-numbers
const MAX_RESPONSE_BYTES = MAX_RESPONSE_KIB * 1024;
const READ_CHUNK_BYTES = 8192;
const REDIRECT_STATUS_MIN = 300;
const REDIRECT_STATUS_MAX = 400;
const NOT_FOUND_STATUS = 404;

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error("Release request failed", { cause: error });
}

function send(
  session: InstanceType<typeof Soup.Session>,
  message: ReturnType<typeof Soup.Message.new>,
  cancel: Gio.Cancellable,
): Promise<Gio.InputStream> {
  return new Promise((resolve, reject) => {
    session.send_async(message, GLib.PRIORITY_DEFAULT, cancel, (_source, result) => {
      try {
        resolve(session.send_finish(result));
      } catch (error) {
        reject(asError(error));
      }
    });
  });
}

function closeStream(stream: Gio.InputStream, cancel: Gio.Cancellable): Promise<boolean> {
  return new Promise((resolve, reject) => {
    stream.close_async(GLib.PRIORITY_DEFAULT, cancel, (_source, result) => {
      try {
        resolve(stream.close_finish(result));
      } catch (error) {
        reject(asError(error));
      }
    });
  });
}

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

// oxlint-disable eslint/max-depth
async function readReleaseBody(stream: Gio.InputStream, cancel: Gio.Cancellable): Promise<string> {
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    // oxlint-disable-next-line eslint/no-await-in-loop
    const bytes = await new Promise<GLib.Bytes>((resolve, reject) => {
      stream.read_bytes_async(
        READ_CHUNK_BYTES,
        GLib.PRIORITY_DEFAULT,
        cancel,
        (_source, result) => {
          try {
            resolve(stream.read_bytes_finish(result));
          } catch (error) {
            reject(asError(error));
          }
        },
      );
    });
    const data = bytes.get_data();
    if (data === null || data.length === 0) {
      break;
    }
    total += data.length;
    if (total > MAX_RESPONSE_BYTES) {
      throw new Error("Release response too large");
    }
    parts.push(data);
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(output);
}

export async function requestRelease(
  cancel: Gio.Cancellable,
  initialUrl: string,
  session: InstanceType<typeof Soup.Session> = new Soup.Session(),
): Promise<string> {
  let url = initialUrl;
  let deadlineActive = 1;
  const deadline = GLib.timeout_add(GLib.PRIORITY_DEFAULT, REQUEST_TIMEOUT_MS, () => {
    cancel.cancel();
    deadlineActive = 0;
    return GLib.SOURCE_REMOVE;
  });
  try {
    for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
      const uri = GLib.Uri.parse(url, GLib.UriFlags.NONE);
      if (
        uri.get_scheme().toLowerCase() !== "https" ||
        (uri.get_host() ?? "").length === 0 ||
        uri.get_userinfo() !== null
      ) {
        throw new Error("Invalid release URI");
      }
      const message = Soup.Message.new("GET", url);
      message.set_flags(Soup.MessageFlags.NO_REDIRECT);
      // oxlint-disable-next-line eslint/no-await-in-loop
      const stream = await send(session, message, cancel);
      try {
        const status = message.get_status();
        if (status >= REDIRECT_STATUS_MIN && status < REDIRECT_STATUS_MAX) {
          const location = message.get_response_headers().get_one("Location");
          if (location === null || redirects === MAX_REDIRECTS) {
            throw new Error("Too many release redirects");
          }
          url = GLib.Uri.resolve_relative(url, location, GLib.UriFlags.NONE);
          continue;
        }
        if (status !== Soup.Status.OK) {
          if (status === NOT_FOUND_STATUS) {
            return "\n404";
          }
          throw new Error("GitHub request failed");
        }
        // oxlint-disable-next-line eslint/no-await-in-loop
        return `${await readReleaseBody(stream, cancel)}\n${status}`;
      } finally {
        try {
          // oxlint-disable-next-line eslint/no-await-in-loop
          await closeStream(stream, cancel);
        } catch {
          // The request has reached a terminal state; stream closure is best effort.
        }
      }
    }
    throw new Error("Too many release redirects");
  } finally {
    if (deadlineActive === 1) {
      GLib.source_remove(deadline);
    }
  }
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
