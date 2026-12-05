// Convert keyboard positions, not linguistic transliteration.
function mapLayout(latin, cyrillic) {
  return new Map([...latin].map((key, index) => [key, [...cyrillic][index]]));
}

function invert(map) {
  return new Map([...map].map(([key, value]) => [value, key]));
}

const latinToRussian = mapLayout(
  "`qwertyuiop[]asdfghjkl;'zxcvbnm,.",
  "ёйцукенгшщзхъфывапролджэячсмитьбю",
);
const latinToUkrainian = new Map(latinToRussian);
latinToUkrainian.set("`", "'");
latinToUkrainian.set("s", "і");
latinToUkrainian.set("]", "ї");
latinToUkrainian.set("'", "є");
latinToUkrainian.set("\\", "ґ");
const russianToLatin = invert(latinToRussian);
const ukrainianToLatin = invert(latinToUkrainian);

// Preserve the inherited Russian phonetic mapping.
const phoneticToLatin = new Map([
  ["а", "a"],
  ["б", "b"],
  ["в", "w"],
  ["г", "g"],
  ["д", "d"],
  ["е", "e"],
  ["ё", "#"],
  ["ж", "v"],
  ["з", "z"],
  ["и", "i"],
  ["й", "j"],
  ["к", "k"],
  ["л", "l"],
  ["м", "m"],
  ["н", "n"],
  ["о", "o"],
  ["п", "p"],
  ["р", "r"],
  ["с", "s"],
  ["т", "t"],
  ["у", "u"],
  ["ы", "y"],
  ["х", "h"],
  ["ф", "f"],
  ["ц", "c"],
  ["ч", "="],
  ["ш", "["],
  ["щ", "]"],
  ["ь", "x"],
  ["ъ", "%"],
  ["э", "\\"],
  ["ю", "`"],
  ["я", "q"],
]);
const latinToPhonetic = invert(phoneticToLatin);

function transcode(term, map) {
  return [...term.toLowerCase()].map(char => map.get(char) ?? char).join("");
}

export function convertedQueries(terms, settings) {
  const maps = [];
  if (settings.get_boolean("enable-cyrillic-to-latin")) {
    maps.push(russianToLatin, ukrainianToLatin);
  }
  if (settings.get_boolean("enable-latin-to-cyrillic")) {
    maps.push(latinToRussian, latinToUkrainian);
  }
  if (settings.get_boolean("enable-phonetic-layout")) {
    maps.push(phoneticToLatin, latinToPhonetic);
  }

  // Native search is case insensitive. Do not repeat equivalent queries.
  const seen = new Set([terms.join(" ").toLowerCase()]);
  const queries = [];
  for (const map of maps) {
    const converted = terms.map(term => transcode(term, map));
    const key = converted.join(" ");
    if (!key.trim() || seen.has(key)) continue;
    seen.add(key);
    queries.push(converted);
  }
  return queries;
}

export function createSearchWrapper(original, settings, isActive) {
  return async function (terms, cancellable) {
    // GNOME re-enters getInitialResultSet after parental controls initialize.
    // Let that invocation handle conversions, rather than searching twice.
    if (!isActive() || this?._parentalControlsManager?.initialized === false) {
      return original.call(this, terms, cancellable);
    }

    const nativeResults = await original.call(this, terms, cancellable);
    const stopped = () => !isActive() || cancellable?.is_cancelled();
    if (stopped() || !Array.isArray(nativeResults) || !terms.length) {
      return nativeResults;
    }

    const results = new Set(nativeResults);
    for (const query of convertedQueries(terms, settings)) {
      if (stopped()) return nativeResults;
      // Delegate to GNOME to retain parental-control filtering, app lookup,
      // usage ranking and future changes to native search behavior.
      const extra = await original.call(this, query, cancellable);
      if (stopped()) return nativeResults;
      if (!Array.isArray(extra)) continue;
      for (const id of extra) {
        // Do not introduce system actions matched by a converted query.
        if (typeof id === "string" && id.endsWith(".desktop")) {
          results.add(id);
        }
      }
    }
    return [...results];
  };
}
