import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCompatibility, parseRelease } from "../src/releases.js";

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

function manifest(shell: string[]): string {
  return `${JSON.stringify({
    "shell-version": shell,
    tag: "v0.3.0",
    uuid: "transcode-appsearch@vyachean.github.io",
    "version-name": "0.3.0",
  })}\n200`;
}

await test("update compatibility requires a matching manifest and GNOME 51", () => {
  assert.deepEqual(checkCompatibility(manifest(["51", "52"]), "0.3.0"), {
    status: "available",
    version: "0.3.0",
  });
  assert.deepEqual(checkCompatibility(manifest(["52"]), "0.3.0"), { status: "incompatible" });
  assert.deepEqual(checkCompatibility(manifest(["51"]), "0.4.0"), { status: "error" });
  assert.deepEqual(checkCompatibility("{}\n200", "0.3.0"), { status: "error" });
  assert.deepEqual(checkCompatibility("{}\n404", "0.3.0"), { status: "error" });
});
