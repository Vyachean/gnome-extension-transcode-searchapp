import Gio from "gi://Gio";
import { AppSearchProvider } from "resource:///org/gnome/shell/ui/appDisplay.js";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import { encodedLayouts, positions } from "./layouts.generated.js";
import {
  type MappingIndex,
  type NativeSearchMethod,
  buildMappings,
  createSearchWrapper,
  decodeLayouts,
  selectLayouts,
  installSearchOverride,
} from "./search.js";

type NativeMethod = NativeSearchMethod<AppSearchProvider, Gio.Cancellable>;

interface SearchState {
  active: boolean;
  maps: MappingIndex;
}

interface Patch {
  restore: () => void;
  state: SearchState;
  settings: Gio.Settings;
  signal: number;
}

export default class TranscodeAppSearchExtension extends Extension {
  private patch: Patch | null = null;

  public override enable(): void {
    if (this.patch !== null) {
      return;
    }

    const provider = AppSearchProvider.prototype,
      // Upstream declarations currently use Promise<any[]>; narrow at the boundary.
      // The method must remain unbound: the wrapper forwards the actual provider instance.
      // oxlint-disable-next-line typescript/unbound-method
      original: NativeMethod = provider.getInitialResultSet,
      settings = new Gio.Settings({ schema_id: "org.gnome.desktop.input-sources" }),
      logger = this.getLogger(),
      state: SearchState = { active: true, maps: buildMappings([], {}) },
      refresh = (): void => {
        try {
          const sources: unknown = settings.get_value("sources").deep_unpack(),
            ids = selectLayouts(sources, encodedLayouts);
          state.maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
        } catch (error) {
          state.maps = buildMappings([], {});
          logger.warn("Unable to refresh keyboard layouts", error);
        }
      };
    refresh();
    const signal = settings.connect("changed::sources", refresh),
      wrapper = createSearchWrapper(
        original,
        () => state.maps,
        () => state.active,
        // GNOME exposes this readiness flag on the provider's internal manager.
        // oxlint-disable-next-line eslint/no-underscore-dangle
        (instance) => instance._parentalControlsManager.initialized,
        (error) => {
          logger.warn("Converted application search failed", error);
        },
      );
    const restore = installSearchOverride(provider, original, wrapper);
    this.patch = { restore, settings, signal, state };
  }

  public override disable(): void {
    const { patch } = this;
    if (patch === null) {
      return;
    }
    patch.state.active = false;
    patch.state.maps = buildMappings([], {});
    this.patch = null;
    patch.restore();
    patch.settings.disconnect(patch.signal);
  }
}
