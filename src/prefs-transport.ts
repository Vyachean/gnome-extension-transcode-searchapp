import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Soup from "gi://Soup?version=3.0";

const REQUEST_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;
const MAX_RESPONSE_KIB = 256;
// oxlint-disable-next-line eslint/no-magic-numbers
const MAX_RESPONSE_BYTES = MAX_RESPONSE_KIB * 1024;
const READ_CHUNK_BYTES = 8192;
const REDIRECT_STATUS_MIN = 300;
const REDIRECT_STATUS_MAX = 400;
const NOT_FOUND_STATUS = 404;
const STREAM_CLEANUP_TIMEOUT_MS = 250;

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error("Release request failed", { cause: error });
}
function hasTimedOut(state: { value: boolean }): boolean {
  return state.value;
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
async function retireStream(
  stream: Gio.InputStream,
  requestCancel: Gio.Cancellable,
  close: typeof closeStream = closeStream,
): Promise<void> {
  const cleanupCancel = new Gio.Cancellable();
  const cancelCleanup = (): void => {
    cleanupCancel.cancel();
  };
  const cancelId = requestCancel.connect(cancelCleanup);
  let timeoutActive = 1;
  const timeout = GLib.timeout_add(GLib.PRIORITY_DEFAULT, STREAM_CLEANUP_TIMEOUT_MS, () => {
    timeoutActive = 0;
    cleanupCancel.cancel();
    return GLib.SOURCE_REMOVE;
  });
  try {
    await close(stream, cleanupCancel);
  } catch {
    // The request has reached a terminal state; stream closure is best effort.
  } finally {
    requestCancel.disconnect(cancelId);
    if (timeoutActive === 1) {
      timeoutActive = 0;
      GLib.source_remove(timeout);
    }
  }
}
function validateReleaseUrl(url: string): void {
  const uri = GLib.Uri.parse(url, GLib.UriFlags.NONE);
  if (
    uri.get_scheme().toLowerCase() !== "https" ||
    (uri.get_host() ?? "").length === 0 ||
    uri.get_userinfo() !== null
  ) {
    throw new Error("Invalid release URI");
  }
}
export // oxlint-disable eslint/max-depth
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
  suppliedSession?: InstanceType<typeof Soup.Session>,
  close: typeof closeStream = closeStream,
): Promise<string> {
  const ownsSession = suppliedSession === undefined;
  const session = suppliedSession ?? new Soup.Session();
  let url = initialUrl;
  let deadlineActive = 1;
  const timeoutState = { value: false };
  const deadline = GLib.timeout_add(GLib.PRIORITY_DEFAULT, REQUEST_TIMEOUT_MS, () => {
    timeoutState.value = true;
    cancel.cancel();
    deadlineActive = 0;
    return GLib.SOURCE_REMOVE;
  });
  try {
    for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
      if (hasTimedOut(timeoutState)) {
        throw new Error("Release request timed out");
      }
      validateReleaseUrl(url);
      const message = Soup.Message.new("GET", url);
      message.set_flags(Soup.MessageFlags.NO_REDIRECT);
      // oxlint-disable-next-line eslint/no-await-in-loop
      const stream = await send(session, message, cancel);
      let response: string | null = null;
      try {
        if (hasTimedOut(timeoutState)) {
          throw new Error("Release request timed out");
        }
        const status = message.get_status();
        if (status >= REDIRECT_STATUS_MIN && status < REDIRECT_STATUS_MAX) {
          const location = message.get_response_headers().get_one("Location");
          if (location === null || redirects === MAX_REDIRECTS) {
            throw new Error("Too many release redirects");
          }
          url = GLib.Uri.resolve_relative(url, location, GLib.UriFlags.NONE);
          continue;
        }
        if (status === Soup.Status.OK) {
          // oxlint-disable-next-line eslint/no-await-in-loop
          response = `${await readReleaseBody(stream, cancel)}\n${status}`;
        } else if (status === NOT_FOUND_STATUS) {
          response = "\n404";
        } else {
          throw new Error("GitHub request failed");
        }
      } finally {
        // oxlint-disable-next-line eslint/no-await-in-loop
        await retireStream(stream, cancel, close);
      }
      if (cancel.is_cancelled()) {
        throw new Error("Release request cancelled");
      }
      if (hasTimedOut(timeoutState)) {
        throw new Error("Release request timed out");
      }
      return response;
    }
    throw new Error("Too many release redirects");
  } finally {
    if (hasTimedOut(timeoutState) && ownsSession) {
      session.abort();
    }
    if (deadlineActive === 1) {
      GLib.source_remove(deadline);
    }
  }
}
