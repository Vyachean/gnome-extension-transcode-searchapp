import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import {
  buildMappings,
  convertedQueries,
  decodeLayouts,
  type CharacterMap,
} from "../src/search.js";

const inputs = ["firefox", "ашкуащч", "123", "settings", "файлы", "🦊", "FIREFOX", "s]'"],
  groups = [
    ["us", "ru"],
    ["us", "ru", "ua", "de", "fr"],
    ["us", "ru", "ua", "de", "fr", "ge", "gr", "il", "es", "it"],
  ],
  iterations = 20_000;

function fullScan(terms: readonly string[], maps: readonly CharacterMap[]): string[][] {
  const seen = new Set([terms.join(" ").toLowerCase()]);
  const queries: string[][] = [];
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
    queries.push(converted);
  }
  return queries;
}

function measure(convert: (terms: readonly string[]) => string[][]): {
  meanMs: number;
  meanExtraQueries: number;
} {
  let queries = 0;
  const start = performance.now();
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const input = inputs[iteration % inputs.length] ?? "";
    queries += convert([input]).length;
  }
  return {
    meanExtraQueries: queries / iterations,
    meanMs: (performance.now() - start) / iterations,
  };
}

for (const ids of groups) {
  globalThis.gc?.();
  const heapBefore = process.memoryUsage().heapUsed;
  const start = performance.now();
  const index = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
  const initializationMs = performance.now() - start;
  globalThis.gc?.();
  const heapDelta = process.memoryUsage().heapUsed - heapBefore;
  for (const input of inputs) {
    assert.deepEqual(convertedQueries([input], index), fullScan([input], index.maps));
  }
  const indexed = measure((terms) => convertedQueries(terms, index));
  const baseline = measure((terms) => fullScan(terms, index.maps));
  console.log(
    JSON.stringify({
      approximateHeapDeltaBytes: heapDelta,
      baselineMeanConversionMs: baseline.meanMs,
      initializationMs,
      layouts: ids.length,
      maps: index.maps.length,
      meanConversionMs: indexed.meanMs,
      meanExtraQueries: indexed.meanExtraQueries,
    }),
  );
}
