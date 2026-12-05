export type Layout = Readonly<Record<string, string>>;
export type Layouts = Readonly<Record<string, Layout>>;
export type CharacterMap = ReadonlyMap<string, string>;
export type EncodedLayouts = Readonly<Record<string, string>>;
export interface MappingIndex {
  readonly maps: readonly CharacterMap[];
  readonly byCharacter: ReadonlyMap<string, readonly number[]>;
}

export function decodeLayouts(
  ids: readonly string[],
  encoded: EncodedLayouts,
  positions: readonly string[],
): Layouts {
  const decoded: Record<string, Layout> = {};
  for (const id of ids) {
    const text = encoded[id];
    if (!Object.hasOwn(encoded, id) || text === undefined) {
      continue;
    }
    const layout: Record<string, string> = {};
    let index = 0;
    for (const char of text) {
      const position = positions[index];
      if (position !== undefined && char !== "\0") {
        layout[position] = char;
      }
      index += 1;
    }
    if (index !== positions.length) {
      throw new Error(`Invalid encoded layout: ${id}`);
    }
    decoded[id] = layout;
  }
  return decoded;
}

function isArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

export function selectLayouts(
  sources: unknown,
  layouts: Readonly<Record<string, unknown>>,
): string[] {
  // US is useful for English application names even on a single-layout system.
  const selected = new Set<string>();
  if (isArray(sources)) {
    for (const entry of sources) {
      if (!isArray(entry)) {
        continue;
      }
      const [kind, id] = entry;
      if (kind === "xkb" && typeof id === "string" && Object.hasOwn(layouts, id)) {
        selected.add(id);
      }
    }
  }
  if (Object.hasOwn(layouts, "us")) {
    selected.add("us");
  }
  return [...selected];
}

export function buildMappings(ids: readonly string[], layouts: Layouts): MappingIndex {
  const maps: CharacterMap[] = [];
  for (const sourceId of ids) {
    const source = layouts[sourceId];
    if (source === undefined) {
      continue;
    }
    for (const targetId of ids) {
      const target = layouts[targetId];
      if (target === undefined || sourceId === targetId) {
        continue;
      }
      const map = new Map<string, string>(),
        ambiguous = new Set<string>();
      for (const [position, from] of Object.entries(source)) {
        const to = target[position];
        if (to === undefined) {
          ambiguous.add(from);
          continue;
        }
        const previous = map.get(from);
        if (previous !== undefined && previous !== to) {
          ambiguous.add(from);
        }
        map.set(from, to);
      }
      for (const char of ambiguous) {
        map.delete(char);
      }
      for (const [from, to] of map) {
        if (from === to) {
          map.delete(from);
        }
      }
      if (map.size > 0) {
        maps.push(map);
      }
    }
  }
  const byCharacter = new Map<string, number[]>();
  for (const [index, map] of maps.entries()) {
    for (const char of map.keys()) {
      const candidates = byCharacter.get(char);
      if (candidates === undefined) {
        byCharacter.set(char, [index]);
      } else {
        candidates.push(index);
      }
    }
  }
  return { byCharacter, maps };
}

export function convertedQueries(terms: readonly string[], index: MappingIndex): string[][] {
  const seen = new Set([terms.join(" ").toLowerCase()]),
    queries: string[][] = [],
    candidates = new Set<number>();
  for (const term of terms) {
    for (const char of term) {
      for (const id of index.byCharacter.get(char) ?? []) {
        candidates.add(id);
      }
    }
  }
  // Preserve the original ordering, evaluating only maps that can change the query.
  for (const id of [...candidates].toSorted((left, right) => left - right)) {
    const map = index.maps[id];
    if (map === undefined) {
      continue;
    }
    const converted = terms.map((term) => {
        let result = "";
        // XKB maps individual Unicode code points, not grapheme clusters.
        for (const char of term) {
          result += map.get(char) ?? char;
        }
        return result;
      }),
      key = converted.join(" ").toLowerCase();
    if (key.trim().length === 0 || seen.has(key)) {
      continue;
    }
    seen.add(key);
    queries.push(converted);
  }
  return queries;
}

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

function resultIds(values: readonly unknown[]): string[] {
  return values.filter((value): value is string => typeof value === "string");
}

export function mergeResults(native: readonly string[], extras: readonly string[]): string[] {
  const nativeUnique = [...new Set(native)];
  const seen = new Set(nativeUnique);
  const converted = [...new Set(extras)].filter((id) => !seen.has(id) && id.endsWith(".desktop"));
  // Preserve native first choice and relative order, reserving the second slot for a correction.
  return [
    ...nativeUnique.slice(0, 1),
    ...converted.slice(0, 1),
    ...nativeUnique.slice(1),
    ...converted.slice(1),
  ];
}

export function createSearchWrapper<Provider, Token extends Cancellation>(
  original: NativeSearchMethod<Provider, Token>,
  getMaps: () => MappingIndex,
  isActive: () => boolean,
  isReady: (provider: Provider) => boolean,
  onError: (error: unknown) => void,
): SearchMethod<Provider, Token> {
  return async function searchWithLayouts(
    this: Provider,
    terms: string[],
    cancellable: Token,
  ): Promise<string[]> {
    if (!isActive() || !isReady(this)) {
      // GNOME re-enters the provider once parental controls initialize.
      return resultIds(await original.call(this, terms, cancellable));
    }
    const native = resultIds(await original.call(this, terms, cancellable)),
      stopped = (): boolean => !isActive() || cancellable.is_cancelled();
    if (stopped() || terms.length === 0) {
      return native;
    }

    const results = new Set<string>();
    for (const query of convertedQueries(terms, getMaps())) {
      if (stopped()) {
        return native;
      }
      let extra: unknown[];
      try {
        // Use GNOME's filtering, parental controls and usage ranking.
        // Sequential calls keep cancellation responsive and avoid concurrent native searches.
        // oxlint-disable-next-line eslint/no-await-in-loop
        extra = await original.call(this, query, cancellable);
      } catch (error) {
        if (stopped()) {
          return native;
        }
        onError(error);
        continue;
      }
      if (stopped()) {
        return native;
      }
      for (const id of extra) {
        if (typeof id === "string" && id.endsWith(".desktop")) {
          results.add(id);
        }
      }
    }
    return mergeResults(native, [...results]);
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
