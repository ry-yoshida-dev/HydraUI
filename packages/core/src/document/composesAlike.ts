import type { ConfigDocument } from "./ConfigDocument.js";

/**
 * Whether two compositions give the application the same config: the same overrides and the same composed values, as
 * after files were saved since one of them was composed.
 *
 * @param left - First composition.
 * @param right - Second composition.
 * @returns Whether both configs are the same.
 */
export function composesAlike(left: ConfigDocument, right: ConfigDocument): boolean {
  if (left === right) {
    return true;
  }
  // The server encodes both the same way, so equal configs serialize equally.
  return JSON.stringify(left.overrides) === JSON.stringify(right.overrides) && JSON.stringify(left.root) === JSON.stringify(right.root);
}
