import { buildCatalog, fuzzySearch } from "../src/fuzzy.js";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts } from "../src/layouts.js";

const ids = ["ru", "us"];
const maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
if (![...convertedQueries(["ашкуащч"], maps)].some((query) => query[0] === "firefox")) {
  throw new Error("GJS Russian layout conversion failed");
}

const catalog = buildCatalog([{ id: "firefox.desktop", names: ["Firefox"] }]);
if (
  fuzzySearch(
    [["firfeox"]],
    catalog,
    () => true,
    () => false,
  )[0] !== "firefox.desktop"
) {
  throw new Error("GJS fuzzy search failed");
}
