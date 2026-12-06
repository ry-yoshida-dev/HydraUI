import type { FoundOutsideChange } from "./FoundOutsideChange.js";
import type { OutsideChange } from "./OutsideChange.js";

/**
 * The change found of the content shown now. A change found for another file, or for another revision of it, as before
 * a save or after the latest content was loaded, is not about what is shown.
 *
 * @param found - What the last read found; undefined before any.
 * @param shown - Path and revision of the content shown; undefined while none is.
 * @returns The change, or undefined when none is known of the content shown.
 */
export function shownOutsideChangeOf(
  found: FoundOutsideChange | undefined,
  shown: { readonly path: string; readonly revision: string } | undefined,
): OutsideChange | undefined {
  return found !== undefined && shown !== undefined && found.path === shown.path && found.revision === shown.revision
    ? found.change
    : undefined;
}
