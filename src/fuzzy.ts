// Bounded Optimal String Alignment: only one edit per word, no distance matrix.
const MIN_FUZZY_LENGTH = 3;
const MAX_RESULTS = 6;
const MAX_QUERY_LENGTH = 128;
const MAX_TERMS = 8;
const SWAP_WIDTH = 2;
const EDIT_SCORE = 2;
const PREFIX_EDIT_SCORE = 3;

interface Word {
  text: string;
  chars: readonly string[];
}

export interface AppCandidate {
  id: string;
  names: readonly string[];
}

interface Entry {
  id: string;
  names: readonly (readonly Word[])[];
}

export type FuzzyCatalog = readonly Entry[];

function words(text: string): Word[] {
  return (
    text
      .normalize("NFC")
      .toLowerCase()
      .match(/[\p{L}\p{N}\p{M}]+/gu) ?? []
  ).map((word) => {
    const chars: string[] = [];
    for (const char of word) {
      chars.push(char);
    }
    return { chars, text: word };
  });
}

export function buildCatalog(apps: readonly AppCandidate[]): FuzzyCatalog {
  const catalog: Entry[] = [];
  for (const { id, names } of apps) {
    if (!id.endsWith(".desktop")) {
      continue;
    }
    catalog.push({
      id,
      names: [...new Set(names)].map((name) => words(name)).filter((name) => name.length > 0),
    });
  }
  return catalog;
}

// Compare a term with a candidate prefix using at most one edit, including transposition.
export function oneEdit(a: readonly string[], b: readonly string[], length: number): boolean {
  if (length > b.length || Math.abs(a.length - length) > 1) {
    return false;
  }
  let i = 0;
  while (i < a.length && i < length && a[i] === b[i]) {
    i += 1;
  }
  if (i === a.length || i === length) {
    return true;
  }
  let x = i,
    y = i;
  if (a.length === length) {
    if (i + 1 < length && a[i] === b[i + 1] && a[i + 1] === b[i]) {
      x += SWAP_WIDTH;
      y += SWAP_WIDTH;
    } else {
      x += 1;
      y += 1;
    }
  } else if (a.length > length) {
    x += 1;
  } else {
    y += 1;
  }
  while (x < a.length && y < length && a[x] === b[y]) {
    x += 1;
    y += 1;
  }
  return x === a.length && y === length;
}

function wordScore(term: Word, candidate: Word): number {
  if (candidate.text === term.text) {
    return 0;
  }
  if (candidate.text.startsWith(term.text)) {
    return 1;
  }
  const { length } = term.chars;
  if (length < MIN_FUZZY_LENGTH) {
    return Infinity;
  }
  let best = Infinity;
  for (const prefix of [length - 1, length, length + 1]) {
    if (oneEdit(term.chars, candidate.chars, prefix)) {
      best = Math.min(best, prefix === candidate.chars.length ? EDIT_SCORE : PREFIX_EDIT_SCORE);
    }
  }
  return best;
}

function nameScore(terms: readonly Word[], name: readonly Word[]): number {
  let total = 0;
  for (const term of terms) {
    let best = Infinity;
    for (const candidate of name) {
      best = Math.min(best, wordScore(term, candidate));
      if (best === 0) {
        break;
      }
    }
    total += best;
    if (!Number.isFinite(total)) {
      break;
    }
  }
  return total;
}

interface Hit {
  id: string;
  score: number;
  length: number;
}

function compareHits(a: Hit, b: Hit): number {
  return a.score - b.score || a.length - b.length || a.id.localeCompare(b.id);
}

export function fuzzySearch(
  queries: readonly (readonly string[])[],
  catalog: FuzzyCatalog,
  allowed: (id: string) => boolean,
  stopped: () => boolean,
): string[] {
  const terms = queries
    .map((query) => query.join(" "))
    .filter((query) => query.length <= MAX_QUERY_LENGTH)
    .map((name) => words(name))
    .filter((query) => query.length > 0 && query.length <= MAX_TERMS);
  if (terms.length === 0) {
    return [];
  }
  const hits: Hit[] = [];
  for (const { id, names } of catalog) {
    if (stopped()) {
      return [];
    }
    let best: Hit = { id, length: Infinity, score: Infinity };
    for (const name of names) {
      const length = name.reduce((sum, word) => sum + word.chars.length, 0);
      for (const query of terms) {
        const score = nameScore(query, name);
        if (score < best.score || (score === best.score && length < best.length)) {
          best = { id, length, score };
        }
      }
    }
    if (Number.isFinite(best.score) && allowed(id)) {
      hits.push(best);
    }
  }
  return hits
    .toSorted(compareHits)
    .slice(0, MAX_RESULTS)
    .map(({ id }) => id);
}
