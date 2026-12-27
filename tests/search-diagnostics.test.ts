import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SearchLifetime,
  createErrorReporter,
  createSearchWrapper,
  type SearchMethod,
  type SearchState,
} from "../src/search.js";

const token = { is_cancelled: () => false };

await test("integrated search diagnostics retain errors through extra and fuzzy successes", async () => {
  const emitted: unknown[] = [];
  const reporter = createErrorReporter((error) => {
    emitted.push(error);
  });
  const state: SearchState = { maps: ["a", "b", "c"].map((value) => new Map([["x", value]])) };
  const lifetime = new SearchLifetime((error) => {
    throw error;
  });
  lifetime.onRetire(() => {
    reporter.recover();
  });
  let fail = true;
  const native: SearchMethod<object, typeof token> = (terms) => {
    if (terms[0] === "x") {
      return Promise.resolve([]);
    }
    if (terms[0] === "a" && fail) {
      return Promise.reject(new Error("query-bearing failure: a"));
    }
    return Promise.resolve([]);
  };
  const wrapped = createSearchWrapper(
    native,
    state,
    () => true,
    reporter.report,
    (_provider, candidates) => {
      assert.ok(candidates.length > 1);
      return [];
    },
    (operation) => {
      reporter.recover(operation);
    },
  );
  await wrapped.call({}, ["x"], token);
  await wrapped.call({}, ["x"], token);
  assert.equal(emitted.length, 1);
  assert.equal(
    (emitted[0] instanceof Error ? emitted[0].message : "").includes("query-bearing"),
    false,
  );

  fail = false;
  await wrapped.call({}, ["x"], token);
  fail = true;
  await wrapped.call({}, ["x"], token);
  assert.equal(emitted.length, 2, "a clean complete operation should clear prior diagnostics");
  lifetime.retire();
  await wrapped.call({}, ["x"], token);
  assert.equal(emitted.length, 3, "retirement should clear diagnostics");
});

await test("late clean completion cannot clear a newer failure or cancellation", async () => {
  const emitted: unknown[] = [];
  const reporter = createErrorReporter((error) => {
    emitted.push(error);
  });
  const maps: SearchState = { maps: ["a", "b"].map((value) => new Map([["x", value]])) };
  let releaseFirst: (() => void) | undefined;
  let invocation = 0;
  const native: SearchMethod<object, typeof token> = (terms) => {
    if (terms[0] === "x") {
      return Promise.resolve([]);
    }
    if (terms[0] === "a") {
      invocation += 1;
      if (invocation === 1) {
        return new Promise((resolve) => {
          releaseFirst = () => {
            resolve([]);
          };
        });
      }
      return Promise.reject(new Error("current failure"));
    }
    return Promise.resolve([]);
  };
  const wrapped = createSearchWrapper(
    native,
    maps,
    () => true,
    reporter.report,
    () => [],
    reporter.recover,
  );
  const lateClean = wrapped.call({}, ["x"], token);
  await Promise.resolve();
  await Promise.resolve();
  const failing = wrapped.call({}, ["x"], token);
  await failing;
  releaseFirst?.();
  await lateClean;
  await wrapped.call({}, ["x"], token);
  assert.equal(emitted.length, 1, "late success must not clear a newer failure");
});

await test("cancelled search completion does not alter current diagnostics", async () => {
  const emitted: unknown[] = [];
  const reporter = createErrorReporter((error) => {
    emitted.push(error);
  });
  reporter.report(new Error("existing diagnostic"));
  const maps: SearchState = { maps: ["a", "b"].map((value) => new Map([["x", value]])) };
  let cancelled = false;
  const cancellation = { is_cancelled: () => cancelled };
  let releaseCancelled: (() => void) | undefined;
  const delayed: SearchMethod<object, typeof cancellation> = (terms) => {
    if (terms[0] === "x") {
      return Promise.resolve([]);
    }
    return new Promise((resolve) => {
      releaseCancelled = () => {
        resolve([]);
      };
    });
  };
  const cancelledWrapper = createSearchWrapper(
    delayed,
    maps,
    () => true,
    reporter.report,
    undefined,
    reporter.recover,
  );
  const pending = cancelledWrapper.call({}, ["x"], cancellation);
  await Promise.resolve();
  await Promise.resolve();
  cancelled = true;
  releaseCancelled?.();
  await pending;
  assert.equal(emitted.length, 1, "cancelled completion must not alter diagnostics");
});
