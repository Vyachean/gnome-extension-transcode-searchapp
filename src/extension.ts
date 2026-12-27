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
  acquireSearchLifetime,
  createErrorReporter,
  createSearchWrapper,
  installSearchOverride,
  ownConnection,
  type SearchLifetime,
} from "./search.js";

type NativeMethod = NativeSearchMethod<AppSearchProvider, Gio.Cancellable>;

interface Patch {
  lifetime: SearchLifetime;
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
    if (this.patch !== null) {
      return;
    }
    const patch = this.createPatch();
    this.patch = patch;
  }

  public override disable(): void {
    const { patch } = this;
    if (patch === null) {
      return;
    }
    this.patch = null;
    patch.lifetime.retire();
  }

  private createPatch(): Patch {
    const provider = AppSearchProvider.prototype,
      // Forward the actual provider instance, not a bound prototype method.
      // oxlint-disable-next-line typescript/unbound-method
      original: NativeMethod = provider.getInitialResultSet,
      settings = new Gio.Settings({ schema_id: "org.gnome.desktop.input-sources" }),
      preferences = this.getSettings(),
      logger = this.getLogger(),
      state: SearchState = { maps: [], typoSearch: true };
    const lifetime = acquireSearchLifetime(
      (error) => {
        logger.warn("Search cleanup failed", error);
      },
      (acquired) => {
        let catalog: FuzzyCatalog | null = null;
        const appSystem = Shell.AppSystem.get_default();
        acquired.onRetire(() => {
          state.maps = null;
          catalog = null;
        });
        this.connectSignals(acquired, appSystem, settings, preferences, state, () => {
          catalog = null;
        });
        const refresh = (): void => {
          this.refreshPreferences(
            preferences,
            settings,
            state,
            () => {
              catalog = null;
            },
            acquired,
          );
        };
        refresh();
        const wrapper = LayoutAwareAppSearchExtension.makeWrapper(
          original,
          state,
          acquired,
          appSystem,
          logger,
          () => catalog,
          (next) => {
            catalog = next;
          },
        );
        acquired.onRetire(installSearchOverride(provider, original, wrapper));
      },
    );
    return { lifetime };
  }

  private connectSignals(
    lifetime: SearchLifetime,
    appSystem: Shell.AppSystem,
    settings: Gio.Settings,
    preferences: Gio.Settings,
    state: SearchState,
    invalidateCatalog: () => void,
  ): void {
    ownConnection(
      lifetime,
      () =>
        appSystem.connect("installed-changed", () => {
          if (lifetime.active) {
            invalidateCatalog();
          }
        }),
      (id) => {
        appSystem.disconnect(id);
      },
    );
    ownConnection(
      lifetime,
      () =>
        settings.connect("changed::sources", () => {
          this.refreshLayouts(lifetime, settings, preferences, state);
        }),
      (id) => {
        settings.disconnect(id);
      },
    );
    ownConnection(
      lifetime,
      () =>
        preferences.connect("changed", () => {
          if (lifetime.active) {
            this.refreshPreferences(preferences, settings, state, invalidateCatalog, lifetime);
          }
        }),
      (id) => {
        preferences.disconnect(id);
      },
    );
  }

  private refreshLayouts(
    lifetime: SearchLifetime,
    settings: Gio.Settings,
    preferences: Gio.Settings,
    state: SearchState,
  ): void {
    if (!lifetime.active) {
      return;
    }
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
      this.getLogger().warn("Unable to refresh keyboard layouts", error);
    }
  }

  private refreshPreferences(
    preferences: Gio.Settings,
    settings: Gio.Settings,
    state: SearchState,
    invalidateCatalog: () => void,
    lifetime: SearchLifetime,
  ): void {
    if (!lifetime.active) {
      return;
    }
    state.typoSearch = preferences.get_boolean("typo-search");
    if (!state.typoSearch) {
      invalidateCatalog();
    }
    this.refreshLayouts(lifetime, settings, preferences, state);
  }

  private static makeWrapper(
    original: NativeMethod,
    state: SearchState,
    lifetime: SearchLifetime,
    appSystem: Shell.AppSystem,
    logger: ReturnType<Extension["getLogger"]>,
    getCatalog: () => FuzzyCatalog | null,
    setCatalog: (catalog: FuzzyCatalog | null) => void,
  ): ReturnType<typeof createSearchWrapper<AppSearchProvider, Gio.Cancellable>> {
    const diagnostics = createErrorReporter((error) => {
      logger.warn("Additional application search failed", error);
    });
    lifetime.onRetire(diagnostics.recover);
    return createSearchWrapper(
      original,
      state,
      // GNOME 51 defers the native search until the parental controls manager is ready.
      // oxlint-disable-next-line eslint/no-underscore-dangle
      (instance) => instance._parentalControlsManager.initialized,
      diagnostics.report,
      (instance, queries, stopped) => {
        if (stopped() || !lifetime.active) {
          return [];
        }
        let catalog = getCatalog();
        if (catalog === null) {
          catalog = readCatalog(appSystem);
          setCatalog(catalog);
        }
        return fuzzySearch(
          queries,
          catalog,
          (id) => {
            const app = appSystem.lookup_app(id);
            // oxlint-disable-next-line eslint/no-underscore-dangle
            return Boolean(app) && instance._parentalControlsManager.shouldShowApp(app.app_info);
          },
          stopped,
        );
      },
      (operation) => {
        diagnostics.recover(operation);
      },
    );
  }
}
