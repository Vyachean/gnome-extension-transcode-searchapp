import { type CharacterMap, convertedQueries } from "./layouts.js";

export interface Cancellation {
  is_cancelled: () => boolean;
}

export type NativeSearchMethod<Provider, Token extends Cancellation> = (
  this: Provider,
  terms: string[],
  cancellable: Token,
) => Promise<unknown[]>;

export type SearchMethod<Provider, Token extends Cancellation> = (
  this: Provider,
  terms: string[],
  cancellable: Token,
) => Promise<string[]>;

export interface SearchState {
  maps: readonly CharacterMap[] | null;
  typoSearch?: boolean;
}

/** Owns resources acquired during one enable cycle. Cleanup is best effort and idempotent. */
export class SearchLifetime {
  private readonly cleanups: (() => void)[] = [];
  private readonly retirements: (() => void)[] = [];
  public active = true;
  private readonly onCleanupError: (error: unknown) => void;

  public constructor(onCleanupError: (error: unknown) => void) {
    this.onCleanupError = onCleanupError;
  }

  public onRetire(action: () => void): void {
    if (this.active) {
      this.retirements.push(action);
    } else {
      action();
    }
  }

  public own(cleanup: () => void): void {
    if (this.active) {
      this.cleanups.push(cleanup);
    } else {
      cleanup();
    }
  }

  public retire(): void {
    if (!this.active) {
      return;
    }
    this.active = false;
    for (const action of this.retirements.splice(0)) {
      try {
        action();
      } catch (error) {
        this.onCleanupError(error);
      }
    }
    for (const action of this.cleanups.splice(0).toReversed()) {
      try {
        action();
      } catch (error) {
        this.onCleanupError(error);
      }
    }
  }
}

/** Create a lifetime and retire it if setup fails partway through acquisition. */
export function acquireSearchLifetime(
  onCleanupError: (error: unknown) => void,
  setup: (lifetime: SearchLifetime) => void,
): SearchLifetime {
  const lifetime = new SearchLifetime(onCleanupError);
  try {
    setup(lifetime);
    return lifetime;
  } catch (error) {
    lifetime.retire();
    throw error;
  }
}

/** Connect and immediately attach the matching disconnect to the lifetime. */
export function ownConnection<Id>(
  lifetime: SearchLifetime,
  connect: () => Id,
  disconnect: (id: Id) => void,
): Id {
  const id = connect();
  lifetime.own(() => {
    disconnect(id);
  });
  return id;
}

export const MAX_EXTRA_SEARCHES = 3;

export function createErrorReporter(onError: (error: unknown) => void): {
  report: (error: unknown) => void;
  recover: () => void;
} {
  const diagnostics = new Set<string>();
  return {
    recover() {
      diagnostics.clear();
    },
    report(error) {
      const message = error instanceof Error ? error.message : String(error),
        key = `${error instanceof Error ? error.name : typeof error}:${message}`;
      if (!diagnostics.has(key)) {
        onError(error);
        diagnostics.add(key);
      }
    },
  };
}

type FuzzyFallback<Provider> = (
  provider: Provider,
  queries: readonly (readonly string[])[],
  stopped: () => boolean,
) => string[];

function resultIds(values: readonly unknown[]): string[] {
  return values.filter((value): value is string => typeof value === "string");
}

export function createSearchWrapper<Provider, Token extends Cancellation>(
  original: NativeSearchMethod<Provider, Token>,
  state: SearchState,
  isReady: (provider: Provider) => boolean,
  onError: (error: unknown) => void,
  fuzzy?: FuzzyFallback<Provider>,
  onRecovery?: () => void,
): SearchMethod<Provider, Token> {
  return async function searchWithLayouts(
    this: Provider,
    terms: string[],
    cancellable: Token,
  ): Promise<string[]> {
    const { maps } = state;
    if (maps === null || !isReady(this)) {
      // GNOME re-enters the provider after parental controls initialize.
      return resultIds(await original.call(this, terms, cancellable));
    }
    const native = resultIds(await original.call(this, terms, cancellable));
    const stopped = (): boolean => state.maps !== maps || cancellable.is_cancelled();
    if (stopped() || native.some((id) => id.endsWith(".desktop"))) {
      return native;
    }

    const candidates: string[][] = [terms];
    let attempts = 0;
    for (const query of convertedQueries(terms, maps)) {
      if (stopped() || attempts >= MAX_EXTRA_SEARCHES) {
        break;
      }
      attempts += 1;
      candidates.push(query);
      try {
        // The native provider performs filtering and ranking. Stop after the first useful correction.
        // oxlint-disable-next-line eslint/no-await-in-loop
        const extra = resultIds(await original.call(this, query, cancellable));
        onRecovery?.();
        if (stopped()) {
          break;
        }
        const apps = extra.filter((id) => id.endsWith(".desktop"));
        if (apps.length > 0) {
          return [...new Set([...native, ...apps])];
        }
      } catch (error) {
        if (stopped()) {
          break;
        }
        onError(error);
      }
    }
    if (fuzzy === undefined || state.typoSearch === false || stopped()) {
      return native;
    }
    try {
      const extras = fuzzy(this, candidates, stopped);
      onRecovery?.();
      return stopped()
        ? native
        : [...new Set([...native, ...extras.filter((id) => id.endsWith(".desktop"))])];
    } catch (error) {
      if (!stopped()) {
        onError(error);
      }
      return native;
    }
  };
}

export function installSearchOverride<Provider, Token extends Cancellation>(
  target: { getInitialResultSet: NativeSearchMethod<Provider, Token> },
  original: NativeSearchMethod<Provider, Token>,
  wrapper: SearchMethod<Provider, Token>,
): () => void {
  target.getInitialResultSet = wrapper;
  return () => {
    if (target.getInitialResultSet === wrapper) {
      target.getInitialResultSet = original;
    }
  };
}
