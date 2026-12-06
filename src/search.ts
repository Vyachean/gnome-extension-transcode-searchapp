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
}

export const MAX_EXTRA_SEARCHES = 3;

type FuzzyFallback<Provider> = (provider: Provider, queries: readonly (readonly string[])[], stopped: () => boolean) => string[];

function resultIds(values: readonly unknown[]): string[] {
  return values.filter((value): value is string => typeof value === "string");
}

export function createSearchWrapper<Provider, Token extends Cancellation>(
  original: NativeSearchMethod<Provider, Token>,
  state: SearchState,
  isReady: (provider: Provider) => boolean,
  onError: (error: unknown) => void,
  fuzzy?: FuzzyFallback<Provider>,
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
    if (
      state.maps !== maps ||
      cancellable.is_cancelled() ||
      native.some((id) => id.endsWith(".desktop"))
    ) {
      return native;
    }

    const candidates: string[][] = [terms];
    let attempts = 0;
    for (const query of convertedQueries(terms, maps)) {
      if (state.maps !== maps || cancellable.is_cancelled() || attempts >= MAX_EXTRA_SEARCHES) {
        break;
      }
      attempts += 1;
      candidates.push(query);
      try {
        // The native provider performs filtering and ranking. Stop after the first useful correction.
        // oxlint-disable-next-line eslint/no-await-in-loop
        const extra = resultIds(await original.call(this, query, cancellable));
        if (state.maps !== maps || cancellable.is_cancelled()) {
          break;
        }
        const apps = extra.filter((id) => id.endsWith(".desktop"));
        if (apps.length > 0) {
          return [...new Set([...native, ...apps])];
        }
      } catch (error) {
        if (state.maps !== maps || cancellable.is_cancelled()) {
          break;
        }
        onError(error);
      }
    }
    const stopped = (): boolean => state.maps !== maps || cancellable.is_cancelled();
    if (fuzzy === undefined || stopped()) {
      return native;
    }
    try {
      const extras = fuzzy(this, candidates, stopped);
      return stopped() ? native : [...new Set([...native, ...extras.filter((id) => id.endsWith(".desktop"))])];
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
