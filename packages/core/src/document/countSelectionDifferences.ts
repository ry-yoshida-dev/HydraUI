import { jsonEquals } from "../json/jsonEquals.js";
import type { ConfigSelection } from "./ConfigSelection.js";

/**
 * Number of groups and values whose edit differs between two selections.
 *
 * @param left - First selection.
 * @param right - Second selection.
 * @returns How many group paths and value paths are edited differently.
 */
export function countSelectionDifferences(left: ConfigSelection, right: ConfigSelection): number {
  const differs = <TValue>(first: Readonly<Record<string, TValue>>, second: Readonly<Record<string, TValue>>): number =>
    [...new Set([...Object.keys(first), ...Object.keys(second)])].filter(
      (path: string) =>
        Object.hasOwn(first, path) !== Object.hasOwn(second, path) || !jsonEquals(first[path] ?? null, second[path] ?? null),
    ).length;
  return differs(left.groups, right.groups) + differs(left.values, right.values);
}
