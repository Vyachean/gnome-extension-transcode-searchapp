import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCatalog, fuzzySearch, oneEdit } from "../src/fuzzy.js";
import { buildMappings, decodeLayouts } from "../src/layouts.js";
import { encodedLayouts, positions } from "../src/layouts.generated.js";
import { type SearchMethod, createSearchWrapper } from "../src/search.js";

const catalog = buildCatalog([
  { id: "firefox.desktop", names: ["Firefox"] },
  { id: "firefox-dev.desktop", names: ["Firefox Developer Edition"] },
  { id: "settings.desktop", names: ["Параметры", "Settings"] },
  { id: "writer.desktop", names: ["LibreOffice Writer"] },
  { id: "files.desktop", names: ["ფაილები", "Files"] },
  { id: "editor.desktop", names: ["Éditeur de texte"] },
  { id: "cjk.desktop", names: ["𠮷野ツール"] },
  { id: "blocked.desktop", names: ["Firefoz"] },
  { id: "power-off", names: ["Firefox"] },
]);
const allowed = (id: string): boolean => id !== "blocked.desktop";
const stopped = (): boolean => false;
const token = { is_cancelled: stopped };

await test("OSA corrects all four one-edit operations and prefixes", () => {
  for (const query of ["firfeox", "firefx", "fiirefox", "xirefox", "firefoz", "irefox", "firef"]) {
    assert.equal(fuzzySearch([[query]], catalog, allowed, stopped)[0], "firefox.desktop", query);
  }
  assert.equal(
    fuzzySearch([["libreofice", "writr"]], catalog, allowed, stopped)[0],
    "writer.desktop",
  );
});

await test("Unicode codepoints, normalized accents and alternate names", () => {
  for (const [query, id] of [
    ["парамтеры", "settings.desktop"],
    ["ფაილბი", "files.desktop"],
    ["e\u0301diteur", "editor.desktop"],
    ["𠮷野ツル", "cjk.desktop"],
  ]) {
    if (query !== undefined) {
      assert.equal(fuzzySearch([[query]], catalog, allowed, stopped)[0], id);
    }
  }
  assert.equal(fuzzySearch([["setings"]], catalog, allowed, stopped)[0], "settings.desktop");
});

await test("short terms do not admit edits, irrelevant and oversized inputs return nothing", () => {
  for (const query of ["", "🦊", "fx", "zzqxxvv", "f".repeat(129)]) {
    assert.deepEqual(fuzzySearch([[query]], catalog, allowed, stopped), []);
  }
});

await test("permissions are checked live; system actions and cancelled results excluded", () => {
  assert.deepEqual(
    fuzzySearch([["firefox"]], catalog, () => false, stopped),
    [],
  );
  assert.ok(!fuzzySearch([["firefox"]], catalog, () => true, stopped).includes("power-off"));
  assert.deepEqual(
    fuzzySearch([["firefox"]], catalog, allowed, () => true),
    [],
  );
});

await test("one edit is bounded by candidate prefix and code points", () => {
  assert.equal(oneEdit(["a", "b"], ["b", "a"], 2), true);
  assert.equal(oneEdit(["a", "b"], ["x", "y"], 2), false);
  assert.equal(oneEdit(["a", "b"], ["a"], 2), false);
});

await test("cascade preserves native search and combines wrong layout with typo", async () => {
  const maps = buildMappings(["ru", "us"], decodeLayouts(["ru", "us"], encodedLayouts, positions));
  const calls: string[][] = [];
  let fuzzyCalls = 0;
  const native: SearchMethod<object, typeof token> = (terms) => {
    calls.push(terms);
    return Promise.resolve(terms[0] === "firefox" ? ["firefox.desktop"] : []);
  };
  const wrapper = createSearchWrapper(
    native,
    { maps },
    () => true,
    (error) => {
      throw new Error("Unexpected", { cause: error });
    },
    (_provider, queries, cancelled) => {
      fuzzyCalls += 1;
      return fuzzySearch(queries, catalog, allowed, cancelled);
    },
  );
  assert.deepEqual(await wrapper.call({}, ["firefox"], token), ["firefox.desktop"]);
  assert.deepEqual(await wrapper.call({}, ["ашкуащч"], token), ["firefox.desktop"]);
  assert.equal(fuzzyCalls, 0);
  const corrected = await wrapper.call({}, ["ашкаущч"], token);
  assert.equal(corrected[0], "firefox.desktop");
  assert.equal(fuzzyCalls, 1);
  assert.equal(calls.length, 5);
});

const nativeActions: SearchMethod<object, typeof token> = () => Promise.resolve(["lock-screen"]);

await test("fuzzy fallback failures preserve native actions and cancellation skips fallback", async () => {
  const errors: unknown[] = [];
  let calls = 0;
  const wrapper = createSearchWrapper(
    nativeActions,
    { maps: [] },
    () => true,
    (error) => {
      errors.push(error);
    },
    () => {
      calls += 1;
      throw new Error("failure");
    },
  );
  assert.deepEqual(await wrapper.call({}, ["test"], token), ["lock-screen"]);
  assert.equal(errors.length, 1);
  assert.deepEqual(await wrapper.call({}, ["test"], { is_cancelled: () => true }), ["lock-screen"]);
  assert.equal(calls, 1);
});

const nativeFirefox: SearchMethod<object, typeof token> = (terms) =>
  Promise.resolve(terms[0] === "firefox" ? ["firefox.desktop"] : []);

await test("search preferences independently disable conversion and typo matching", async () => {
  const state = {
    maps: buildMappings(["ru", "us"], decodeLayouts(["ru", "us"], encodedLayouts, positions)),
    typoSearch: false,
  };
  const wrapper = createSearchWrapper(
    nativeFirefox,
    state,
    () => true,
    (error) => {
      throw new Error("Unexpected", { cause: error });
    },
    (_provider, queries, cancelled) => fuzzySearch(queries, catalog, allowed, cancelled),
  );
  assert.deepEqual(await wrapper.call({}, ["ашкуащч"], token), ["firefox.desktop"]);
  assert.deepEqual(await wrapper.call({}, ["firfeox"], token), []);
  state.maps = [];
  state.typoSearch = true;
  assert.deepEqual(await wrapper.call({}, ["firfeox"], token), [
    "firefox.desktop",
    "firefox-dev.desktop",
  ]);
  assert.deepEqual(await wrapper.call({}, ["ашкуащч"], token), []);
  state.typoSearch = false;
  assert.deepEqual(await wrapper.call({}, ["firfeox"], token), []);
});

await test("localized README typo examples match application display names", () => {
  for (const [query, name] of [
    ["firfeox", "Firefox"],
    ["парамтеры", "Параметры"],
    ["calcladora", "Calculadora"],
    ["calculdora", "Calculadora"],
    ["计算气", "计算器"],
    ["計算肌", "計算機"],
    ["ファイヌ", "ファイル"],
    ["계상기", "계산기"],
  ] as const) {
    const example = buildCatalog([{ id: "example.desktop", names: [name] }]);
    assert.deepEqual(fuzzySearch([[query]], example, allowed, stopped), ["example.desktop"], query);
  }
});
