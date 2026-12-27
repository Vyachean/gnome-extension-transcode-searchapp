declare module "gi://Soup?version=3.0" {
  import type Gio from "gi://Gio";

  const Soup: {
    MessageFlags: { NO_REDIRECT: number };
    Message: {
      new: (method: string, uri: string) => {
        set_flags: (flags: number) => void;
        get_status: () => number;
        get_response_headers: () => { get_one: (name: string) => string | null };
      };
    };
    Session: new () => {
      send_async: (message: object, priority: number, cancellable: Gio.Cancellable) => Promise<Gio.InputStream>;
    };
    Status: { OK: number };
  };
  export default Soup;
}

declare class TextDecoder {
  public constructor(encoding: string, options?: { fatal?: boolean });
  public decode(input?: Uint8Array): string;
}
