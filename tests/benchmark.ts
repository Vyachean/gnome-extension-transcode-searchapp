import { performance } from "node:perf_hooks";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts } from "../src/search.js";

const inputs = ["firefox", "ашкуащч", "123", "settings", "файлы"];
const groups = [["us", "ru"], ["us", "ru", "ua", "de", "fr"], ["us", "ru", "ua", "de", "fr", "ge", "gr", "il", "es", "it"]];
const iterations = 20_000;

for (const ids of groups) {
  global.gc?.();
  const heapBefore = process.memoryUsage().heapUsed;
  const start = performance.now();
  const index = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
  const initializationMs = performance.now() - start;
  global.gc?.();
  const heapDelta = process.memoryUsage().heapUsed - heapBefore;
  let queries = 0;
  const queryStart = performance.now();
  for (let i = 0; i < iterations; i += 1) {
    const input = inputs[i % inputs.length] ?? "";
    queries += convertedQueries([input], index).length;
  }
  const elapsed = performance.now() - queryStart;
  console.log(JSON.stringify({
    layouts: ids.length, maps: index.maps.length, initializationMs,
    approximateHeapDeltaBytes: heapDelta, meanConversionMs: elapsed / iterations,
    meanExtraQueries: queries / iterations,
  }));
}
