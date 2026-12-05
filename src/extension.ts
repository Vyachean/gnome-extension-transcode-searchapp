import Gio from "gi://Gio";
import { AppSearchProvider } from "resource:///org/gnome/shell/ui/appDisplay.js";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import { encodedLayouts, positions } from "./layouts.generated.js";
import { buildMappings, decodeLayouts, selectLayouts } from "./layouts.js";
import {
  type NativeSearchMethod,
  type SearchState,
  createSearchWrapper,
  installSearchOverride,
} from "./search.js";

type NativeMethod = NativeSearchMethod<AppSearchProvider, Gio.Cancellable>;

interface Patch {
  restore: () => void;
  settings: Gio.Settings;
  signal: number;
  state: SearchState;
}

export default class LayoutAwareAppSearchExtension extends Extension {
  private patch: Patch | null = null;

  public override enable(): void {
    const provider = AppSearchProvider.prototype,
      // Forward the actual provider instance, not a bound prototype method.
      // oxlint-disable-next-line typescript/unbound-method
      original: NativeMethod = provider.getInitialResultSet,
      settings = new Gio.Settings({ schema_id: "org.gnome.desktop.input-sources" }),
      logger = this.getLogger(),
      state: SearchState = { maps: [] },
      refresh = (): void => {
        try {
          const sources: unknown = settings.get_value("sources").deep_unpack(),
            ids = selectLayouts(sources, encodedLayouts);
          state.maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
        } catch (error) {
          state.maps = [];
          logger.warn("Unable to refresh keyboard layouts", error);
        }
      };
    // GSettings requires a read after connecting to changed::sources.
    const signal = settings.connect("changed::sources", refresh);
    refresh();
    const wrapper = createSearchWrapper(
      original,
      state,
      // GNOME 51 defers the native search until the parental controls manager is ready.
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
    // Invalidate in-flight requests and release maps even if a foreign override retains ours.
    patch.state.maps = null;
    this.patch = null;
    patch.restore();
    patch.settings.disconnect(patch.signal);
  }
}
