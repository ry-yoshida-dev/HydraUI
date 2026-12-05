import type { DraftChange } from "./DraftChange.js";

/**
 * Makes a change to the keys of the file shown and saves it.
 *
 * @returns Why the file refuses the change, such as a value of the wrong type or a key already there, or undefined once
 * it is made.
 */
export type DraftChangeHandler = (change: DraftChange) => string | undefined;
