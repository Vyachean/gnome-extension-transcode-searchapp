import Adw from "gi://Adw?version=1";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import Soup from "gi://Soup?version=3.0";

function assert(condition, message) {
  if (!condition)
    throw new Error(message);
}

function wait(ms) {
  return new Promise(resolve => GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
    resolve();
    return GLib.SOURCE_REMOVE;
  }));
}

function collect(widget, type) {
  const matches = widget instanceof type ? [widget] : [];
  for (let child = widget.get_first_child(); child; child = child.get_next_sibling())
    matches.push(...collect(child, type));
  return matches;
}

Adw.init();
const resource = Gio.Resource.load("build/prefs-test.gresource");
Gio.resources_register(resource);
const { addUpdates } = await import("../build/src/prefs.js");
const { requestRelease } = await import("../build/src/prefs-transport.js");
const server = new Soup.Server();
const delayedSources = [];
server.tls_certificate = Gio.TlsCertificate.new_from_files(
  GLib.getenv("PREFS_TLS_CERT"), GLib.getenv("PREFS_TLS_KEY"));
server.add_handler(null, (_server, message, path) => {
  if (path === "/redirect") {
    message.set_status(302, "Found");
    message.get_response_headers().append("Location", "/latest");
    message.set_response("text/plain", Soup.MemoryUse.COPY, "");
    return;
  }
  if (path === "/latest") {
    message.set_status(200, "OK");
    message.set_response("application/json", Soup.MemoryUse.COPY,
      '{"tag_name":"v0.2.1","draft":false,"prerelease":false}');
    return;
  }
  if (path === "/slow-close") {
    message.set_status(200, "OK");
    message.set_response("application/json", Soup.MemoryUse.COPY,
      '{"tag_name":"v0.2.1","draft":false,"prerelease":false}');
    return;
  }
  if (["/downgrade", "/userinfo", "/invalid-host", "/loop"].includes(path)) {
    message.set_status(302, "Found");
    const target = path === "/downgrade" ? "http://localhost/blocked"
      : path === "/userinfo" ? "https://user@localhost/blocked"
      : path === "/invalid-host" ? "https://%/blocked" : "/loop";
    message.get_response_headers().append("Location", target);
    message.set_response("text/plain", Soup.MemoryUse.COPY, "");
    return;
  }
  if (path === "/missing") {
    message.set_status(404, "Not Found");
    message.set_response("text/plain", Soup.MemoryUse.COPY, "");
    return;
  }
  if (path === "/large") {
    message.set_status(200, "OK");
    message.set_response("application/json", Soup.MemoryUse.COPY, "x".repeat(256 * 1024 + 1));
    return;
  }
  server.pause_message(message);
  const source = GLib.timeout_add(GLib.PRIORITY_DEFAULT, path === "/close" ? 300 : 12000, () => {
    message.set_status(200, "OK");
    message.set_response("application/json", Soup.MemoryUse.COPY,
      '{"tag_name":"v0.2.1","draft":false,"prerelease":false}');
    server.unpause_message(message);
    delayedSources.splice(delayedSources.indexOf(source), 1);
    return GLib.SOURCE_REMOVE;
  });
  delayedSources.push(source);
});
server.listen_local(0, Soup.ServerListenOptions.HTTPS | Soup.ServerListenOptions.IPV4_ONLY);
const base = server.get_uris()[0].to_string().replace(/^http:/u, "https:").replace(/\/$/u, "");
const session = new Soup.Session();
session.set_tls_database(Gio.TlsFileDatabase.new(GLib.getenv("PREFS_TLS_CERT")));
const transport = (cancel, url) => requestRelease(cancel, url, session);
const response = await transport(new Gio.Cancellable(), base + "/redirect");
assert(response.endsWith("\n200"), "Soup callback/finish transport lost HTTP status");
for (const path of ["/downgrade", "/userinfo", "/invalid-host", "/loop"]) {
  let rejected = false;
  try {
    await transport(new Gio.Cancellable(), base + path);
  } catch {
    rejected = true;
  }
  assert(rejected, "Unsafe or excessive redirect was accepted: " + path);
}
assert((await transport(new Gio.Cancellable(), base + "/missing")) === "\n404",
  "404 response status contract was not preserved");
let oversizedRejected = false;
try {
  await transport(new Gio.Cancellable(), base + "/large");
} catch {
  oversizedRejected = true;
}
assert(oversizedRejected, "Response body limit was not enforced");
const cancelledRead = new Gio.Cancellable();
const cancelledRequest = transport(cancelledRead, base + "/close");
GLib.timeout_add(GLib.PRIORITY_DEFAULT, 50, () => {
  cancelledRead.cancel();
  return GLib.SOURCE_REMOVE;
});
let cancellationRejected = false;
try {
  await cancelledRequest;
} catch {
  cancellationRejected = true;
}
assert(cancellationRejected, "Cancellation did not retire the pending stream request");
assert((await transport(new Gio.Cancellable(), base + "/latest")).endsWith("\n200"),
  "Cancellation retired the shared fixture session");

function updatesWindow(url) {
  const window = new Adw.PreferencesWindow();
  const page = new Adw.PreferencesPage();
  addUpdates(page, window, "0.2.0", base + url, base, transport);
  window.add(page);
  window.present();
  const row = collect(page, Adw.ActionRow).find(item => item.title === "Check for updates");
  const button = collect(row, Gtk.Button)[0];
  button.emit("clicked");
  return { window, row, button };
}

const timeout = updatesWindow("/stall");
await wait(10200);
assert(timeout.row.subtitle === "Unable to check for updates.", "Timeout did not restore status");
assert(timeout.button.sensitive, "Timeout did not re-enable the check button");
timeout.window.close();

const closing = updatesWindow("/close");
await wait(50);
closing.window.close();
await wait(500);
assert(closing.row.subtitle === "Checking…", "Closed preferences received a stale update");
const cleanupCancel = new Gio.Cancellable();
let closeEntered = false;
let closeCalls = 0;
let cleanupCancellable = null;
const cleanupPending = requestRelease(cleanupCancel, base + "/slow-close", session,
  (_stream, cancellable) => new Promise((resolve, reject) => {
    closeCalls += 1;
    closeEntered = true;
    cleanupCancellable = cancellable;
    cancellable.connect(() => {
      reject(new Error("Injected close cancelled"));
    });
  }));
while (!closeEntered)
  await wait(1);
cleanupCancel.cancel();
let cleanupRejected = false;
try {
  await cleanupPending;
} catch {
  cleanupRejected = true;
}
assert(cleanupRejected, "Cancellation during stream retirement was ignored");
assert(closeCalls === 1, "Stream retirement did not run exactly once");
assert(cleanupCancellable !== cleanupCancel && cleanupCancellable.is_cancelled(),
  "Stream retirement did not use and cancel its cleanup Cancellable");
let cappedCleanup = null;
const cappedResponse = await requestRelease(new Gio.Cancellable(), base + "/slow-close", session,
  (_stream, cancellable) => new Promise(resolve => {
    cappedCleanup = cancellable;
    cancellable.connect(() => resolve(true));
  }));
assert(cappedResponse.endsWith("\n200"), "Cleanup cap changed a completed response");
assert(cappedCleanup !== null && cappedCleanup.is_cancelled(),
  "Stream retirement cap did not cancel its cleanup Cancellable");
assert((await transport(new Gio.Cancellable(), base + "/latest")).endsWith("\n200"),
  "Stream retirement aborted the shared fixture session");
server.disconnect();
for (const source of delayedSources)
  GLib.source_remove(source);
print("GJS Soup transport, timeout, and close cleanup passed");
