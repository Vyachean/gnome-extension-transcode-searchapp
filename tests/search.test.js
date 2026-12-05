import test from "node:test";
import assert from "node:assert/strict";
import { convertedQueries, createSearchWrapper } from "../src/search.js";

const settings = (...enabled) => ({
  get_boolean: key => enabled.includes(key),
});
const fromCyrillic = "enable-cyrillic-to-latin";
const toCyrillic = "enable-latin-to-cyrillic";
const phonetic = "enable-phonetic-layout";

test("Russian wrong-layout input converts to English", () => {
  assert.deepEqual(convertedQueries(["АШКУАЩЧ"], settings(fromCyrillic)), [["firefox"]]);
});

test("Russian and Ukrainian reverse mappings remain distinct", () => {
  assert.deepEqual(convertedQueries(["s]'"], settings(toCyrillic)), [["ыъэ"], ["іїє"]]);
  assert.ok(convertedQueries(["іїєґ"], settings(fromCyrillic))
    .some(query => query[0] === "s]'\\"));
});

test("phonetic mapping is bidirectional", () => {
  assert.deepEqual(convertedQueries(["фирефоь"], settings(phonetic)), [["firefox"]]);
  assert.deepEqual(convertedQueries(["firefox"], settings(phonetic)), [["фирефоь"]]);
});

test("disabled, empty and unchanged queries do not trigger extra searches", () => {
  assert.deepEqual(convertedQueries(["firefox"], settings()), []);
  assert.deepEqual(convertedQueries(["123"], settings(fromCyrillic, toCyrillic, phonetic)), []);
  assert.deepEqual(convertedQueries([], settings(fromCyrillic, toCyrillic, phonetic)), []);
});

test("native order and system actions are preserved, converted results deduplicated", async () => {
  const calls = [];
  const provider = {};
  const cancellable = { is_cancelled: () => false };
  const native = async function (terms, token) {
    assert.equal(this, provider);
    assert.equal(token, cancellable);
    calls.push(terms);
    return terms[0] === "ашкуащч"
      ? ["native.desktop", "lock-screen"]
      : ["native.desktop", "firefox.desktop", "power-off"];
  };
  const wrapped = createSearchWrapper(native, settings(fromCyrillic), () => true);
  assert.deepEqual(await wrapped.call(provider, ["ашкуащч"], cancellable),
    ["native.desktop", "lock-screen", "firefox.desktop"]);
  assert.deepEqual(calls, [["ашкуащч"], ["firefox"]]);
});

test("cancelled search does not run conversions", async () => {
  let calls = 0;
  const wrapped = createSearchWrapper(async () => {
    calls++;
    return ["native.desktop"];
  }, settings(fromCyrillic), () => true);
  assert.deepEqual(await wrapped(["ашкуащч"], { is_cancelled: () => true }),
    ["native.desktop"]);
  assert.equal(calls, 1);
});

test("disabling during an in-flight search discards converted results", async () => {
  let active = true;
  const wrapped = createSearchWrapper(async terms => {
    if (terms[0] === "firefox") {
      active = false;
      return ["firefox.desktop"];
    }
    return ["native.desktop"];
  }, settings(fromCyrillic), () => active);
  assert.deepEqual(await wrapped(["ашкуащч"]), ["native.desktop"]);
});

test("inactive wrapper delegates without converting", async () => {
  let calls = 0;
  const wrapped = createSearchWrapper(async () => {
    calls++;
    return ["native.desktop"];
  }, settings(fromCyrillic), () => false);
  assert.deepEqual(await wrapped(["ашкуащч"]), ["native.desktop"]);
  assert.equal(calls, 1);
});

test("uninitialized parental controls defer to the native provider", async () => {
  let calls = 0;
  const wrapped = createSearchWrapper(async () => {
    calls++;
    return ["native.desktop"];
  }, settings(fromCyrillic), () => true);
  assert.deepEqual(await wrapped.call({ _parentalControlsManager: { initialized: false } },
    ["ашкуащч"]), ["native.desktop"]);
  assert.equal(calls, 1);
});

test("native filtering is not bypassed by converted search", async () => {
  const wrapped = createSearchWrapper(async terms => {
    // The native provider omits an application blocked by parental controls.
    return terms[0] === "firefox" ? ["allowed.desktop"] : [];
  }, settings(fromCyrillic), () => true);
  assert.deepEqual(await wrapped(["ашкуащч"]), ["allowed.desktop"]);
});
