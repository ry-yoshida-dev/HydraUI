import type { GroupKey } from "./GroupKey.js";

/**
 * Split a group key such as `sink@output` into its group and package.
 *
 * @param key - Group key.
 * @returns The group and the package, if one follows `@`.
 */
export function parseGroupKey(key: string): GroupKey {
  const at: number = key.indexOf("@");
  return at === -1 ? { group: key, package: undefined } : { group: key.slice(0, at), package: key.slice(at + 1) };
}
