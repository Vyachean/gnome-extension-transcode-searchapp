import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type SearchMethod,
  SearchLifetime,
  installSearchOverride,
  ownConnection,
} from "../src/search.js";

const method =
  (id: string): SearchMethod<object, { is_cancelled: () => boolean }> =>
  () =>
    Promise.resolve([id]);

test("late setup failure disconnects acquired signals and retired callbacks stay inert", () => {
  const errors: unknown[] = [],
    cleanup: string[] = [],
    callbacks: (() => void)[] = [];
  let value = 0;
  const lifetime = new SearchLifetime((error) => errors.push(error));
  const connect = (): number => {
    const id = callbacks.push(() => {
      if (lifetime.active) value += 1;
    });
    return id;
  };
  const disconnect =
    (name: string) =>
    (id: number): void => {
      cleanup.push(name);
      assert.ok(id > 0);
    };
  ownConnection(lifetime, () => connect(), disconnect("app"));
  ownConnection(lifetime, () => connect(), disconnect("settings"));
  assert.throws(() =>
    ownConnection(
      lifetime,
      () => {
        throw new Error("late connect");
      },
      () => {},
    ),
  );
  lifetime.retire();
  callbacks.forEach((callback) => callback());
  assert.deepEqual(cleanup, ["settings", "app"]);
  assert.equal(value, 0);
  assert.deepEqual(errors, []);
});

test("cleanup failures are logged, later cleanup runs, and foreign overrides survive", () => {
  const errors: unknown[] = [],
    calls: string[] = [];
  const original = method("original"),
    wrapper = method("wrapper"),
    foreign = method("foreign");
  const target = { getInitialResultSet: original };
  const lifetime = new SearchLifetime((error) => errors.push(error));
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

test("fresh enable and repeated enable/disable do not duplicate ownership", () => {
  const original = method("original"),
    wrapper = method("wrapper");
  const target = { getInitialResultSet: original };
  let active: SearchLifetime | null = null;
  let acquisitions = 0,
    releases = 0;
  const enable = (): void => {
    if (active !== null) return;
    const lifetime = new SearchLifetime(() => {});
    active = lifetime;
    ownConnection(
      lifetime,
      () => ++acquisitions,
      () => {
        releases += 1;
      },
    );
    lifetime.onRetire(installSearchOverride(target, original, wrapper));
  };
  const disable = (): void => {
    const lifetime = active;
    if (lifetime === null) return;
    active = null;
    lifetime.retire();
  };
  enable();
  enable();
  assert.equal(acquisitions, 1);
  assert.equal(target.getInitialResultSet, wrapper);
  disable();
  disable();
  assert.equal(releases, 1);
  assert.equal(target.getInitialResultSet, original);
  enable();
  enable();
  assert.equal(acquisitions, 2);
  disable();
  assert.equal(releases, 2);
});
