import { performance } from "node:perf_hooks";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts } from "../src/layouts.js";

const inputs = ["firefox", "ашкуащч", "123", "settings", "файлы", "🦊", "FIREFOX", "s]'"],
  groups = [
    ["us", "ru"],
    ["us", "ru", "ua", "de", "fr"],
    ["us", "ru", "ua", "de", "fr", "ge", "gr", "il", "es", "it"],
  ],
  iterations = 20_000;

for (const ids of groups) {
  globalThis.gc?.();
  const heapBefore = process.memoryUsage().heapUsed;
  const start = performance.now();
  const maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
  const initializationMs = performance.now() - start;
  globalThis.gc?.();
  const heapDelta = process.memoryUsage().heapUsed - heapBefore;
  let candidates = 0;
  const queryStart = performance.now();
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const input = inputs[iteration % inputs.length] ?? "";
    candidates += [...convertedQueries([input], maps)].length;
  }
  console.log(
    JSON.stringify({
      approximateHeapDeltaBytes: heapDelta,
      initializationMs,
      layouts: ids.length,
      maps: maps.length,
      meanCandidates: candidates / iterations,
      meanConversionMs: (performance.now() - queryStart) / iterations,
    }),
  );
}
