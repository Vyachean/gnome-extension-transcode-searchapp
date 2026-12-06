export type Layout = Readonly<Record<string, string>>;
export type Layouts = Readonly<Record<string, Layout>>;
export type CharacterMap = ReadonlyMap<string, string>;
export type EncodedLayouts = Readonly<Record<string, string>>;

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

export function buildMappings(ids: readonly string[], layouts: Layouts): CharacterMap[] {
  const maps: CharacterMap[] = [],
    targets = ids.includes("us") ? ["us", ...ids.filter((id) => id !== "us")] : ids;
  for (const sourceId of ids) {
    const source = layouts[sourceId];
    if (source === undefined) {
      continue;
    }
    for (const targetId of targets) {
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
  return maps;
}

// Keep the configured ordering, with the common US target preferred.
export function* convertedQueries(
  terms: readonly string[],
  maps: readonly CharacterMap[],
): Generator<string[]> {
  const seen = new Set([terms.join(" ").toLowerCase()]);
  for (const map of maps) {
    const converted = terms.map((term) => {
      let result = "";
      for (const char of term) {
        result += map.get(char) ?? char;
      }
      return result;
    });
    const key = converted.join(" ").toLowerCase();
    if (key.trim().length === 0 || seen.has(key)) {
      continue;
    }
    seen.add(key);
    yield converted;
  }
}
