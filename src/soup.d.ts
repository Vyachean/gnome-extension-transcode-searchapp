declare module "gi://Soup?version=3.0" {
  import type Gio from "gi://Gio";

  type AsyncResult = Parameters<Gio.InputStream["read_bytes_finish"]>[0];
  type AsyncCallback = (source: object, result: AsyncResult) => void;

  interface Message {
    set_flags: (flags: number) => void;
    get_status: () => number;
    get_response_headers: () => { get_one: (name: string) => string | null };
  }

  interface Session {
    abort: () => void;
    send_async: (
      message: Message,
      priority: number,
      cancellable: Gio.Cancellable | null,
      callback: AsyncCallback,
    ) => void;
    send_finish: (result: AsyncResult) => Gio.InputStream;
  }

  const Soup: {
    MessageFlags: { NO_REDIRECT: number };
    Message: { new: (method: string, uri: string) => Message };
    Session: new () => Session;
    Status: { OK: number };
  };
  export default Soup;
}

declare class TextDecoder {
  public constructor(encoding: string, options?: { fatal?: boolean });
  public decode(input?: Uint8Array): string;
}
