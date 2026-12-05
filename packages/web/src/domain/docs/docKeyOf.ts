/**
 * Key a key of a level is explained under: its path from the top of the file joined with `.`, such as `train.lr`.
 *
 * @param level - Keys leading to the level.
 * @param key - The key.
 * @returns The key of its explanation.
 */
export function docKeyOf(level: readonly string[], key: string): string {
  return [...level, key].join(".");
}
