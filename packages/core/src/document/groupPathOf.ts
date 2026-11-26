/**
 * Group directory of a group key, dropping the package of `group@package`.
 *
 * @param key - Group key as listed in a document, such as `sink@output`.
 * @returns The group path, such as `sink`.
 */
export function groupPathOf(key: string): string {
  const at: number = key.indexOf("@");
  return at === -1 ? key : key.slice(0, at);
}
