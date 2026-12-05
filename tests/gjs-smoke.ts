import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts } from "../src/layouts.js";

const ids = ["ru", "us"];
const maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
if (![...convertedQueries(["ашкуащч"], maps)].some((query) => query[0] === "firefox")) {
  throw new Error("GJS Russian layout conversion failed");
}
