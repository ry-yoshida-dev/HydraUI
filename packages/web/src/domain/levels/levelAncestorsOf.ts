import type { LevelAncestor } from "./LevelAncestor.js";

/**
 * The levels above the one shown, the top of the file first. Each is named by its depth rather than its keys, which
 * may hold any text.
 *
 * @param fileName - Name of the file, standing for its top.
 * @param level - Keys leading to the level shown.
 * @returns The levels, without the one shown.
 */
export function levelAncestorsOf(fileName: string, level: readonly string[]): readonly LevelAncestor[] {
  return [
    { value: "0", text: fileName, level: [] },
    ...level.slice(0, -1).map((key: string, index: number) => ({ value: String(index + 1), text: key, level: level.slice(0, index + 1) })),
  ];
}
