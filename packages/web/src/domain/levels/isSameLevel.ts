import type { LevelAddress } from "./LevelAddress.js";

/**
 * Whether two addresses name the same level of the same file.
 *
 * @param first - One address.
 * @param second - The other address.
 * @returns True when the file and every key leading to the level agree.
 */
export function isSameLevel(first: LevelAddress, second: LevelAddress): boolean {
  return (
    first.filePath === second.filePath &&
    first.level.length === second.level.length &&
    first.level.every((key: string, index: number) => key === second.level[index])
  );
}
