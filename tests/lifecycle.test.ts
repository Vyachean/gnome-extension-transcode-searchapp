import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type SearchMethod,
  SearchLifetime,
  acquireSearchLifetime,
  installSearchOverride,
  ownConnection,
} from "../src/search.js";

const method =
  (id: string): SearchMethod<object, { is_cancelled: () => boolean }> =>
  () =>
    Promise.resolve([id]);

await test("late setup failure disconnects acquired signals and retired callbacks stay inert", () => {
  const errors: unknown[] = [],
    cleanup: string[] = [],
    callbacks: (() => void)[] = [];
  let value = 0;
  let lifetime!: SearchLifetime;
  const connect = (): number => {
    const id = callbacks.push(() => {
      if (lifetime.active) {
        value += 1;
      }
    });
    return id;
  };
  const disconnect =
    (name: string) =>
    (id: number): void => {
      cleanup.push(name);
      assert.ok(id > 0);
    };
  assert.throws(() => {
    lifetime = acquireSearchLifetime(
      (error) => {
        errors.push(error);
      },
      (acquired) => {
        lifetime = acquired;
        ownConnection(acquired, () => connect(), disconnect("app"));
        ownConnection(acquired, () => connect(), disconnect("settings"));
        ownConnection(
          acquired,
          () => {
            throw new Error("late connect");
          },
          () => {
            cleanup.push("unexpected");
          },
        );
      },
    );
  });
  for (const callback of callbacks) {
    callback();
  }
  assert.deepEqual(cleanup, ["settings", "app"]);
  assert.equal(value, 0);
  assert.deepEqual(errors, []);
});

await test("cleanup failures are logged, later cleanup runs, and foreign overrides survive", () => {
  const errors: unknown[] = [],
    calls: string[] = [];
  const original = method("original"),
    wrapper = method("wrapper"),
    foreign = method("foreign");
  const target = { getInitialResultSet: original };
  const lifetime = new SearchLifetime((error) => {
    errors.push(error);
  });
  lifetime.own(() => {
    calls.push("disconnect");
    throw new Error("disconnect failed");
  });
  lifetime.onRetire(() => {
    calls.push("retire");
  });
  lifetime.onRetire(installSearchOverride(target, original, wrapper));
  target.getInitialResultSet = foreign;
  lifetime.retire();
  assert.deepEqual(calls, ["retire", "disconnect"]);
  assert.equal(errors.length, 1);
  assert.equal(target.getInitialResultSet, foreign);
});

await test("acquired lifetime owns setup and releases resources on retirement", () => {
  const original = method("original"),
    wrapper = method("wrapper");
  const target = { getInitialResultSet: original };
  let acquisitions = 0,
    releases = 0;
  const lifetime = acquireSearchLifetime(
    () => {
      releases += 1;
    },
    (acquired) => {
      ownConnection(
        acquired,
        () => {
          acquisitions += 1;
          return acquisitions;
        },
        () => {
          releases += 1;
        },
      );
      acquired.onRetire(installSearchOverride(target, original, wrapper));
    },
  );
  assert.equal(acquisitions, 1);
  assert.equal(target.getInitialResultSet, wrapper);
  lifetime.retire();
  lifetime.retire();
  assert.equal(releases, 1);
  assert.equal(target.getInitialResultSet, original);
});
