import Gio from "gi://Gio";
import Shell from "gi://Shell";
import { type FuzzyCatalog, buildCatalog, fuzzySearch } from "./fuzzy.js";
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
  preferences: Gio.Settings;
  preferenceSignal: number;
  state: SearchState;
  clearCatalog: () => void;
}

function readCatalog(appSystem: Shell.AppSystem): FuzzyCatalog {
  return buildCatalog(
    appSystem.get_installed().flatMap((info) => {
      const id = info.get_id();
      if (id === null || id.length === 0 || !info.should_show()) {
        return [];
      }
      return [{ id, names: [info.get_name(), info.get_display_name()] }];
    }),
  );
}

export default class LayoutAwareAppSearchExtension extends Extension {
  private patch: Patch | null = null;

  public override enable(): void {
    const provider = AppSearchProvider.prototype,
      // Forward the actual provider instance, not a bound prototype method.
      // oxlint-disable-next-line typescript/unbound-method
      original: NativeMethod = provider.getInitialResultSet,
      settings = new Gio.Settings({ schema_id: "org.gnome.desktop.input-sources" }),
      preferences = this.getSettings(),
      logger = this.getLogger(),
      state: SearchState = { maps: [], typoSearch: true },
      refresh = (): void => {
        try {
          if (!preferences.get_boolean("layout-search")) {
            state.maps = [];
            return;
          }
          const sources: unknown = settings.get_value("sources").deep_unpack(),
            ids = selectLayouts(sources, encodedLayouts);
          state.maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
        } catch (error) {
          state.maps = [];
          logger.warn("Unable to refresh keyboard layouts", error);
        }
      };
    let catalog: FuzzyCatalog | null = null;
    const appSystem = Shell.AppSystem.get_default();
    // Invalidate only; rebuild on the next fuzzy search, not on installation events.
    const appSignal = appSystem.connect("installed-changed", () => {
      catalog = null;
    });
    const clearCatalog = (): void => {
      catalog = null;
      appSystem.disconnect(appSignal);
    };
    // GSettings requires a read after connecting to changed::sources.
    const signal = settings.connect("changed::sources", refresh);
    const refreshPreferences = (): void => {
      state.typoSearch = preferences.get_boolean("typo-search");
      if (!state.typoSearch) {
        catalog = null;
      }
      refresh();
    };
    const preferenceSignal = preferences.connect("changed", refreshPreferences);
    refreshPreferences();
    const wrapper = createSearchWrapper(
      original,
      state,
      // GNOME 51 defers the native search until the parental controls manager is ready.
      // oxlint-disable-next-line eslint/no-underscore-dangle
      (instance) => instance._parentalControlsManager.initialized,
      (error) => {
        logger.warn("Additional application search failed", error);
      },
      (instance, queries, stopped) => {
        if (stopped()) {
          return [];
        }
        catalog ??= readCatalog(appSystem);
        return fuzzySearch(
          queries,
          catalog,
          (id) => {
            const app = appSystem.lookup_app(id);
            // Check visibility and parental controls at query time, never cache permission.
            // oxlint-disable-next-line eslint/no-underscore-dangle
            return Boolean(app) && instance._parentalControlsManager.shouldShowApp(app.app_info);
          },
          stopped,
        );
      },
    );
    const restore = installSearchOverride(provider, original, wrapper);
    this.patch = { clearCatalog, preferenceSignal, preferences, restore, settings, signal, state };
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
    patch.preferences.disconnect(patch.preferenceSignal);
    patch.clearCatalog();
  }
}
