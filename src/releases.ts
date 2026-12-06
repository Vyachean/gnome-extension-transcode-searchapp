export type ReleaseResult =
  | { status: "available"; version: string }
  | { status: "current" | "unavailable" | "error" };

const NOT_FOUND = -1;
const VERSION = /^(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)$/u;

function components(value: string): number[] | null {
  if (!VERSION.test(value)) {
    return null;
  }
  const parts = value.split(".").map(Number);
  return parts.every((part) => Number.isSafeInteger(part)) ? parts : null;
}

function isNewer(latest: readonly number[], current: readonly number[]): boolean {
  for (const [index, part] of latest.entries()) {
    const installed = current[index] ?? 0;
    if (part !== installed) {
      return part > installed;
    }
  }
  return false;
}

export function parseRelease(response: string, installed: string): ReleaseResult {
  const separator = response.lastIndexOf("\n");
  if (separator === NOT_FOUND) {
    return { status: "error" };
  }
  const code = response.slice(separator + 1).trim();
  if (code === "404") {
    return { status: "unavailable" };
  }
  if (code !== "200") {
    return { status: "error" };
  }
  try {
    const release: unknown = JSON.parse(response.slice(0, separator));
    if (
      typeof release !== "object" ||
      release === null ||
      !("tag_name" in release) ||
      !("draft" in release) ||
      !("prerelease" in release) ||
      release.draft !== false ||
      release.prerelease !== false ||
      typeof release.tag_name !== "string" ||
      !release.tag_name.startsWith("v")
    ) {
      return { status: "error" };
    }
    const version = release.tag_name.slice(1);
    const next = components(version);
    const current = components(installed);
    if (next === null || current === null) {
      return { status: "error" };
    }
    return isNewer(next, current) ? { status: "available", version } : { status: "current" };
  } catch {
    return { status: "error" };
  }
}
