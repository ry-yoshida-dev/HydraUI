import { parseGroupKey } from "./parseGroupKey.js";

/**
 * Group directory of a group key, dropping the package of `group@package`.
 *
 * @param key - Group key as listed in a document, such as `sink@output`.
 * @returns The group path, such as `sink`.
 */
export function groupPathOf(key: string): string {
  return parseGroupKey(key).group;
}
