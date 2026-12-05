import { performance } from "node:perf_hooks";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts } from "../src/search.js";

const inputs = ["firefox", "ашкуащч", "123", "settings", "файлы"],
  groups = [
    ["us", "ru"],
    ["us", "ru", "ua", "de", "fr"],
    ["us", "ru", "ua", "de", "fr", "ge", "gr", "il", "es", "it"],
  ],
  iterations = 20_000;

for (const ids of groups) {
  globalThis.gc?.();
  const heapBefore = process.memoryUsage().heapUsed,
    start = performance.now(),
    index = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions)),
    initializationMs = performance.now() - start;
  globalThis.gc?.();
  const heapDelta = process.memoryUsage().heapUsed - heapBefore;
  let queries = 0;
  const queryStart = performance.now();
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const input = inputs[iteration % inputs.length] ?? "";
    queries += convertedQueries([input], index).length;
  }
  const elapsed = performance.now() - queryStart;
  console.log(
    JSON.stringify({
      approximateHeapDeltaBytes: heapDelta,
      initializationMs,
      layouts: ids.length,
      maps: index.maps.length,
      meanConversionMs: elapsed / iterations,
      meanExtraQueries: queries / iterations,
    }),
  );
}
