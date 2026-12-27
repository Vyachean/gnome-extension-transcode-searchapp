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
const NO_ERROR_OPERATION = -1;

export function createErrorReporter(onError: (error: unknown) => void): {
  report: (error: unknown, operation?: number) => void;
  recover: (operation?: number) => void;
} {
  const diagnostics = new Set<string>();
  let latestErrorOperation = NO_ERROR_OPERATION;
  return {
    recover(operation) {
      if (operation !== undefined && latestErrorOperation >= operation) {
        return;
      }
      diagnostics.clear();
      latestErrorOperation = NO_ERROR_OPERATION;
    },
    report(error, operation = 0) {
      latestErrorOperation = Math.max(latestErrorOperation, operation);
      const key = error instanceof Error ? "Error" : typeof error;
      if (!diagnostics.has(key)) {
        onError(new Error(`Additional application search failed (${key})`));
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

async function runExtraSearches<Provider, Token extends Cancellation>(
  provider: Provider,
  terms: string[],
  maps: readonly CharacterMap[],
  native: string[],
  cancellable: Token,
  stopped: () => boolean,
  original: NativeSearchMethod<Provider, Token>,
  onError: (error: unknown, operation?: number) => void,
  operation: number,
): Promise<{ candidates: string[][]; hadError: boolean; match: string[] | null }> {
  const candidates: string[][] = [terms];
  let attempts = 0;
  let hadError = false;
  for (const query of convertedQueries(terms, maps)) {
    if (stopped() || attempts >= MAX_EXTRA_SEARCHES) {
      break;
    }
    attempts += 1;
    candidates.push(query);
    try {
      // The native provider performs filtering and ranking. Stop after the first useful correction.
      // oxlint-disable-next-line eslint/no-await-in-loop
      const extra = resultIds(await original.call(provider, query, cancellable));
      if (stopped()) {
        break;
      }
      const apps = extra.filter((id) => id.endsWith(".desktop"));
      if (apps.length > 0) {
        return { candidates, hadError, match: [...new Set([...native, ...apps])] };
      }
    } catch (error) {
      if (stopped()) {
        break;
      }
      hadError = true;
      onError(error, operation);
    }
  }
  return { candidates, hadError, match: null };
}

function recoverIfClean(
  hadError: boolean,
  stopped: () => boolean,
  onRecovery: ((operation: number) => void) | undefined,
  operation: number,
): void {
  if (!hadError && !stopped()) {
    onRecovery?.(operation);
  }
}

export function createSearchWrapper<Provider, Token extends Cancellation>(
  original: NativeSearchMethod<Provider, Token>,
  state: SearchState,
  isReady: (provider: Provider) => boolean,
  onError: (error: unknown, operation?: number) => void,
  fuzzy?: FuzzyFallback<Provider>,
  onRecovery?: (operation: number) => void,
): SearchMethod<Provider, Token> {
  let operationSequence = 0;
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
    operationSequence += 1;
    const operation = operationSequence;

    const fallback = await runExtraSearches(
      this,
      terms,
      maps,
      native,
      cancellable,
      stopped,
      original,
      onError,
      operation,
    );
    if (fallback.match !== null) {
      recoverIfClean(fallback.hadError, stopped, onRecovery, operation);
      return fallback.match;
    }
    if (fuzzy === undefined || state.typoSearch === false || stopped()) {
      recoverIfClean(fallback.hadError, stopped, onRecovery, operation);
      return native;
    }
    try {
      const extras = fuzzy(this, fallback.candidates, stopped);
      const result = stopped()
        ? native
        : [...new Set([...native, ...extras.filter((id) => id.endsWith(".desktop"))])];
      recoverIfClean(fallback.hadError, stopped, onRecovery, operation);
      return result;
    } catch (error) {
      if (!stopped()) {
        onError(error, operation);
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
