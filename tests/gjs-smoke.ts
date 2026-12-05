import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts, mergeResults } from "../src/search.js";

const ids = ["ru", "us"];
const index = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
if (!convertedQueries(["ашкуащч"], index).some((query) => query[0] === "firefox")) {
  throw new Error("GJS Russian layout conversion failed");
}
if (mergeResults(["a.desktop"], ["b.desktop"])[1] !== "b.desktop") {
  throw new Error("GJS merge failed");
}
