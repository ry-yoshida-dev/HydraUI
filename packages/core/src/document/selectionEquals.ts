import { jsonEquals } from "../json/jsonEquals.js";
import type { ConfigSelection } from "./ConfigSelection.js";

/**
 * Whether two selections make the same edits.
 *
 * @param left - First selection.
 * @param right - Second selection.
 * @returns Whether both have the same group choices and values.
 */
export function selectionEquals(left: ConfigSelection, right: ConfigSelection): boolean {
  return jsonEquals(left.groups, right.groups) && jsonEquals(left.values, right.values);
}
