import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { buildMappings, convertedQueries, decodeLayouts, selectLayouts } from "../src/layouts.js";
import {
  type SearchMethod,
  type SearchState,
  MAX_EXTRA_SEARCHES,
  createErrorReporter,
  createSearchWrapper,
  installSearchOverride,
} from "../src/search.js";

const layouts = decodeLayouts(
  ["us", "ru", "ua", "ru+phonetic", "de", "fr", "ge"],
  encodedLayouts,
  positions,
);

function queries(terms: readonly string[], ids: readonly string[]): string[][] {
  return [...convertedQueries(terms, buildMappings(ids, layouts))];
}

const token = { is_cancelled: () => false },
  unexpectedError = (error: unknown): never => {
    throw error instanceof Error ? error : new Error("Unexpected search error", { cause: error });
  };

await test("configured XKB variants and US fallback are selected once", () => {
  assert.deepEqual(
    selectLayouts(
      [
        ["xkb", "ru+phonetic"],
        ["ibus", "mozc"],
        ["xkb", "ru+phonetic"],
        ["xkb", "invalid"],
      ],
      layouts,
    ),
    ["ru+phonetic", "us"],
  );
});

await test("Russian and Ukrainian convert in both directions", () => {
  assert.ok(queries(["ашкуащч"], ["ru", "us"]).some((q) => q[0] === "firefox"));
  assert.ok(queries(["АШКУАЩЧ"], ["ru", "us"]).some((q) => q[0] === "FIREFOX"));
  assert.ok(queries(["s]'"], ["us", "ua"]).some((q) => q[0] === "іїє"));
  assert.ok(queries(["іїє"], ["ua", "us"]).some((q) => q[0] === "s]'"));
  assert.deepEqual(queries(["pvscn"], ["us", "ua"]), [["зміст"]]);
});

await test("European layout variants use physical key positions", () => {
  assert.ok(queries(["q"], ["us", "fr"]).some((q) => q[0] === "a"));
  assert.ok(queries(["y"], ["us", "de"]).some((q) => q[0] === "z"));
});

await test("Georgian and phonetic layouts exist", () => {
  assert.ok(Object.hasOwn(layouts, "ge"));
  assert.ok(Object.hasOwn(layouts, "ru+phonetic"));
  assert.ok(queries(["ф"], ["ru+phonetic", "us"]).some((q) => q[0] === "f"));
});

await test("identical conversions are deduplicated and blank queries ignored", () => {
  assert.deepEqual(queries(["ашкуащч"], ["ru", "ua", "us"]), [["firefox"]]);
  assert.deepEqual(queries([], ["ru", "us"]), []);
});

await test("ambiguous physical positions are not arbitrarily inverted", () => {
  const maps = buildMappings(["a", "b"], { a: { x: "q", y: "q" }, b: { x: "a", y: "b" } });
  assert.deepEqual([...convertedQueries(["q"], maps)], []);
});

await test("normal application results do not invoke extra searches", async () => {
  let calls = 0;
  const native: SearchMethod<object, typeof token> = () => {
    calls += 1;
    return Promise.resolve(["native.desktop", "lock-screen"]);
  };
  const wrapped = createSearchWrapper(
    native,
    { maps: buildMappings(["ru", "us"], layouts) },
    () => true,
    unexpectedError,
  );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["native.desktop", "lock-screen"]);
  assert.equal(calls, 1);
});

await test("fallback preserves native actions and ignores converted actions", async () => {
  const calls: string[][] = [];
  const native: SearchMethod<object, typeof token> = (terms, cancellation) => {
    assert.equal(cancellation, token);
    calls.push(terms);
    return Promise.resolve(
      terms[0] === "ашкуащч"
        ? ["lock-screen"]
        : ["firefox.desktop", "firefox.desktop", "power-off"],
    );
  };
  const wrapped = createSearchWrapper(
    native,
    { maps: buildMappings(["ru", "us"], layouts) },
    () => true,
    unexpectedError,
  );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["lock-screen", "firefox.desktop"]);
  assert.deepEqual(calls, [["ашкуащч"], ["firefox"]]);
});

await test("disabled, deferred and cancelled searches delegate to GNOME", async () => {
  let calls = 0;
  const native: SearchMethod<object, typeof token> = () => {
    calls += 1;
    return Promise.resolve([]);
  };
  await Promise.all(
    [
      [false, true, false],
      [true, false, false],
      [true, true, true],
    ].map(async ([active, ready, cancelled]) => {
      const wrapped = createSearchWrapper(
        native,
        { maps: active === true ? buildMappings(["ru", "us"], layouts) : null },
        () => ready === true,
        unexpectedError,
      );
      assert.deepEqual(
        await wrapped.call({}, ["ашкуащч"], { is_cancelled: () => cancelled === true }),
        [],
      );
    }),
  );
  assert.equal(calls, 3);
});

await test("disable or layout refresh during fallback discards obsolete results", async () => {
  await Promise.all(
    [null, []].map(async (replacement) => {
      const state: SearchState = { maps: buildMappings(["ru", "us"], layouts) };
      const native: SearchMethod<object, typeof token> = (terms) => {
        if (terms[0] === "firefox") {
          state.maps = replacement;
          return Promise.resolve(["firefox.desktop"]);
        }
        return Promise.resolve([]);
      };
      const wrapped = createSearchWrapper(native, state, () => true, unexpectedError);
      assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), []);
    }),
  );
});

await test("additional errors do not hide native actions", async () => {
  const errors: unknown[] = [],
    failure = new Error("extra failed");
  const native: SearchMethod<object, typeof token> = (terms) =>
    terms[0] === "firefox" ? Promise.reject(failure) : Promise.resolve(["lock-screen"]);
  const wrapped = createSearchWrapper(
    native,
    { maps: buildMappings(["ru", "us"], layouts) },
    () => true,
    (error) => {
      errors.push(error);
    },
  );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["lock-screen"]);
  assert.deepEqual(errors, [failure]);
});

await test("search diagnostics deduplicate failures and reset on recovery", () => {
  const emitted: unknown[] = [],
    reporter = createErrorReporter((error) => {
      emitted.push(error);
    }),
    first = new Error("lookup failed"),
    changed = new Error("catalog failed");
  reporter.report(first);
  reporter.report(first);
  reporter.report(changed);
  reporter.report(first);
  reporter.recover();
  reporter.report(changed);
  assert.deepEqual(emitted, [first, changed, changed]);
});
await test("fallback is bounded when nothing matches", async () => {
  const maps = ["a", "b", "c", "d", "e"].map((char) => new Map([["x", char]]));
  const calls: string[][] = [];
  const native: SearchMethod<object, typeof token> = (terms) => {
    calls.push(terms);
    return Promise.resolve([]);
  };
  const wrapped = createSearchWrapper(native, { maps }, () => true, unexpectedError);
  assert.deepEqual(await wrapped.call({}, ["x"], token), []);
  assert.equal(calls.length, MAX_EXTRA_SEARCHES + 1);
  assert.deepEqual(calls, [["x"], ["a"], ["b"], ["c"]]);
});
await test("all generated layouts have exactly one code point per position", () => {
  for (const [id, text] of Object.entries(encodedLayouts)) {
    const decoded = decodeLayouts([id], encodedLayouts, positions);
    const layout = decoded[id];
    assert.ok(layout !== undefined);
    assert.equal(positions.map((position) => layout[position] ?? "\0").join(""), text, id);
  }
});

await test("generated layout source and JavaScript keep lines below the review limit", () => {
  for (const path of ["src/layouts.generated.ts", "build/src/layouts.generated.js"]) {
    const longest = Math.max(
      ...readFileSync(path, "utf8")
        .split("\n")
        .map((line) => line.length),
    );
    assert.ok(longest <= 200, `${path} has a ${longest}-character line`);
  }
});

await test("missing keys and supplementary Unicode retain physical positions", () => {
  assert.deepEqual(decodeLayouts(["test"], { test: "a\0🦊b" }, ["x", "y", "z", "w"]), {
    test: { w: "b", x: "a", z: "🦊" },
  });
  assert.throws(() => decodeLayouts(["test"], { test: String.raw`a\0b` }, ["x", "y", "z"]));
});
await test("a character at a missing target position is ambiguous", () => {
  const maps = buildMappings(["a", "b"], { a: { x: "q", y: "q" }, b: { x: "a" } });
  assert.deepEqual([...convertedQueries(["q"], maps)], []);
});

function fixedSearch(id: string): SearchMethod<object, typeof token> {
  return () => Promise.resolve([id]);
}

await test("override restores the original only while it owns the method", () => {
  const original = fixedSearch("original.desktop");
  const wrapper = fixedSearch("wrapper.desktop");
  const foreign = fixedSearch("foreign.desktop");
  const target = { getInitialResultSet: original };
  const restore = installSearchOverride(target, original, wrapper);
  assert.equal(target.getInitialResultSet, wrapper);
  restore();
  assert.equal(target.getInitialResultSet, original);
  const restoreAgain = installSearchOverride(target, original, wrapper);
  target.getInitialResultSet = foreign;
  restoreAgain();
  assert.equal(target.getInitialResultSet, foreign);
});

await test("US target is tried first and unsupported queries yield no candidates", () => {
  assert.equal(queries(["ашкуащч"], ["ru", "de", "us"])[0]?.[0], "firefox");
  assert.deepEqual(queries(["🦊"], ["ru", "us"]), []);
});

await test("successful fallback stops before later candidates", async () => {
  const maps = ["a", "b", "c"].map((char) => new Map([["x", char]]));
  const calls: string[][] = [];
  const native: SearchMethod<object, typeof token> = (terms) => {
    calls.push(terms);
    return Promise.resolve(terms[0] === "a" ? ["app.desktop"] : []);
  };
  const wrapped = createSearchWrapper(native, { maps }, () => true, unexpectedError);
  assert.deepEqual(await wrapped.call({}, ["x"], token), ["app.desktop"]);
  assert.deepEqual(calls, [["x"], ["a"]]);
});

await test("cancellation during fallback discards the converted match", async () => {
  let cancelled = false;
  const cancellation = { is_cancelled: () => cancelled };
  const native: SearchMethod<object, typeof cancellation> = (terms) => {
    if (terms[0] === "firefox") {
      cancelled = true;
      return Promise.resolve(["firefox.desktop"]);
    }
    return Promise.resolve([]);
  };
  const wrapped = createSearchWrapper(
    native,
    { maps: buildMappings(["ru", "us"], layouts) },
    () => true,
    unexpectedError,
  );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], cancellation), []);
});

await test("localized README examples match the bundled XKB mappings", () => {
  for (const [id, query, expected] of [
    ["ru", "ашкуащч", "firefox"],
    ["ua", "тфгешдгі", "nautilus"],
    ["ge", "ფირეფოხ", "firefox"],
    ["de", "yotero", "zotero"],
    ["fr", "qudqcity", "audacity"],
    ["ara", "بهقثبخء", "firefox"],
    ["in", "नतम", "vlc"],
    ["tr", "fırefox", "firefox"],
  ] as const) {
    const ids = [id, "us"];
    const maps = buildMappings(ids, decodeLayouts(ids, encodedLayouts, positions));
    assert.deepEqual(convertedQueries([query], maps).next().value, [expected], id);
  }
});
