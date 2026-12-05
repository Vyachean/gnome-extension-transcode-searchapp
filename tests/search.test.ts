import assert from "node:assert/strict";
import { test } from "node:test";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import {
  type SearchMethod,
  buildMappings,
  convertedQueries,
  createSearchWrapper,
  decodeLayouts,
  selectLayouts,
  mergeResults,
  installSearchOverride,
} from "../src/search.js";

const layouts = decodeLayouts(
  ["us", "ru", "ua", "ru+phonetic", "de", "fr", "ge"],
  encodedLayouts,
  positions,
);

function queries(terms: readonly string[], ids: readonly string[]): string[][] {
  return convertedQueries(terms, buildMappings(ids, layouts));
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
  assert.deepEqual(convertedQueries(["q"], maps), []);
});

await test("native search order, system actions and filtering are preserved", async () => {
  const calls: string[][] = [],
    native: SearchMethod<object, typeof token> = function native(terms, cancellation) {
      assert.equal(cancellation, token);
      calls.push(terms);
      return Promise.resolve(
        terms[0] === "ашкуащч"
          ? ["native.desktop", "lock-screen"]
          : ["native.desktop", "firefox.desktop", "power-off"],
      );
    },
    wrapped = createSearchWrapper(
      native,
      () => buildMappings(["ru", "us"], layouts),
      () => true,
      () => true,
      unexpectedError,
    );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), [
    "native.desktop",
    "firefox.desktop",
    "lock-screen",
  ]);
  assert.deepEqual(calls, [["ашкуащч"], ["firefox"]]);
});

await test("disabled, deferred and cancelled searches delegate to GNOME", async () => {
  let calls = 0;
  const native: SearchMethod<object, typeof token> = () => {
    calls += 1;
    return Promise.resolve(["native.desktop"]);
  };
  await Promise.all(
    [
      [false, true, false],
      [true, false, false],
      [true, true, true],
    ].map(async ([active, ready, cancelled]) => {
      const wrapped = createSearchWrapper(
        native,
        () => buildMappings(["ru", "us"], layouts),
        () => active === true,
        () => ready === true,
        unexpectedError,
      );
      assert.deepEqual(
        await wrapped.call({}, ["ашкуащч"], { is_cancelled: () => cancelled === true }),
        ["native.desktop"],
      );
    }),
  );
  assert.equal(calls, 3);
});

await test("disable during converted search discards extra results", async () => {
  let active = true;
  const native: SearchMethod<object, typeof token> = (terms) => {
      if (terms[0] === "firefox") {
        active = false;
        return Promise.resolve(["firefox.desktop"]);
      }
      return Promise.resolve(["native.desktop"]);
    },
    wrapped = createSearchWrapper(
      native,
      () => buildMappings(["ru", "us"], layouts),
      () => active,
      () => true,
      unexpectedError,
    );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["native.desktop"]);
});

await test("an extra search error does not hide native results", async () => {
  const errors: unknown[] = [],
    failure = new Error("extra failed"),
    native: SearchMethod<object, typeof token> = (terms) =>
      terms[0] === "firefox" ? Promise.reject(failure) : Promise.resolve(["native.desktop"]),
    wrapped = createSearchWrapper(
      native,
      () => buildMappings(["ru", "us"], layouts),
      () => true,
      () => true,
      (error) => {
        errors.push(error);
      },
    );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["native.desktop"]);
  assert.deepEqual(errors, [failure]);
});

await test("index skips irrelevant maps without losing conversions", () => {
  const index = buildMappings(["us", "ru", "de", "fr", "ge"], layouts);
  assert.deepEqual(convertedQueries(["🦊"], index), []);
  assert.ok(convertedQueries(["ашкуащч"], index).some((query) => query[0] === "firefox"));
  assert.ok(index.byCharacter.has("ш"));
  assert.equal(index.byCharacter.has("🦊"), false);
});

await test("all generated layouts have exactly one code point per position", () => {
  for (const [id, text] of Object.entries(encodedLayouts)) {
    assert.equal(Array.from(text).length, positions.length, id);
    const decoded = decodeLayouts([id], encodedLayouts, positions);
    const layout = decoded[id];
    assert.ok(layout !== undefined);
    assert.equal(positions.map((position) => layout[position] ?? "\0").join(""), text, id);
  }
});

await test("missing keys and supplementary Unicode retain physical positions", () => {
  assert.deepEqual(decodeLayouts(["test"], { test: "a\0🦊b" }, ["x", "y", "z", "w"]), {
    test: { w: "b", x: "a", z: "🦊" },
  });
  assert.throws(() => decodeLayouts(["test"], { test: "a\\0b" }, ["x", "y", "z"]));
});

await test("one converted result is visible without losing native ordering", () => {
  const native = ["a.desktop", "b.desktop", "c.desktop", "d.desktop", "e.desktop", "f.desktop"];
  const merged = mergeResults(native, [
    "firefox.desktop",
    "a.desktop",
    "power-off",
    "extra.desktop",
  ]);
  assert.equal(merged[0], "a.desktop");
  assert.equal(merged[1], "firefox.desktop");
  assert.deepEqual(
    merged.filter((id) => native.includes(id)),
    native,
  );
  assert.equal(merged.includes("power-off"), false);
  assert.deepEqual(mergeResults(native, []), native);
});

await test("disabled wrapper can be re-enabled without retaining old results", async () => {
  let active = true;
  const native: SearchMethod<object, typeof token> = (terms) =>
    Promise.resolve(terms[0] === "firefox" ? ["firefox.desktop"] : []);
  const wrapped = createSearchWrapper(
    native,
    () => buildMappings(["ru", "us"], layouts),
    () => active,
    () => true,
    unexpectedError,
  );
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["firefox.desktop"]);
  active = false;
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), []);
  active = true;
  assert.deepEqual(await wrapped.call({}, ["ашкуащч"], token), ["firefox.desktop"]);
});

await test("a character at a missing target position is ambiguous", () => {
  const maps = buildMappings(["a", "b"], { a: { x: "q", y: "q" }, b: { x: "a" } });
  assert.deepEqual(convertedQueries(["q"], maps), []);
});

await test("override restores the original only while it owns the method", () => {
  const original: SearchMethod<object, typeof token> = () => Promise.resolve(["original.desktop"]);
  const wrapper: SearchMethod<object, typeof token> = () => Promise.resolve(["wrapper.desktop"]);
  const foreign: SearchMethod<object, typeof token> = () => Promise.resolve(["foreign.desktop"]);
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
