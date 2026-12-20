const EXACT_VERSION = /^\d+(?:\.\d+)*$/;

/**
 * Picks the lowest exact fixed version above the installed one.
 * Detectors may report lists or ranges; returns undefined when those do not
 * name a clear exact version, so callers never write a range as a pin.
 */
export function selectFixedVersion(
  installedVersion: string | undefined,
  fixedVersions: string[],
): string | undefined {
  const entries = fixedVersions
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter((value) => value !== "");

  // An inclusive lower bound names a fixed version only when it stands alone.
  const candidates =
    entries.length === 1 ? [entries[0]!.replace(/^>=\s*/, "")] : entries;
  if (!candidates.every((value) => EXACT_VERSION.test(value))) {
    return undefined;
  }

  if (installedVersion === undefined) {
    return candidates.length === 1 ? candidates[0] : undefined;
  }
  const installed = installedVersion.trim();
  if (!EXACT_VERSION.test(installed)) {
    return undefined;
  }

  return candidates
    .filter((value) => compareVersions(value, installed) > 0)
    .sort(compareVersions)[0];
}

function compareVersions(left: string, right: string): number {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return 0;
}
