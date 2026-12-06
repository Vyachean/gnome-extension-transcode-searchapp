import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRelease } from "../src/releases.js";

function response(tag: string): string {
  return `${JSON.stringify({ draft: false, prerelease: false, tag_name: tag })}\n200`;
}

await test("stable release comparison uses numeric version components", () => {
  assert.deepEqual(parseRelease(response("v0.10.0"), "0.2.0"), {
    status: "available",
    version: "0.10.0",
  });
  assert.deepEqual(parseRelease(response("v0.2.0"), "0.2.0"), { status: "current" });
  assert.deepEqual(parseRelease(response("v0.1.0"), "0.2.0"), { status: "current" });
  assert.deepEqual(parseRelease(response("v0.02.0"), "0.2.0"), { status: "error" });
});

await test("release parser rejects prereleases and malformed responses", () => {
  assert.deepEqual(
    parseRelease('{"draft":false,"prerelease":true,"tag_name":"v0.3.0"}\n200', "0.2.0"),
    { status: "error" },
  );
  assert.deepEqual(parseRelease("{}\n404", "0.2.0"), { status: "unavailable" });
  assert.deepEqual(parseRelease("garbage\n200", "0.2.0"), { status: "error" });
  assert.deepEqual(parseRelease("{}\n403", "0.2.0"), { status: "error" });
});
