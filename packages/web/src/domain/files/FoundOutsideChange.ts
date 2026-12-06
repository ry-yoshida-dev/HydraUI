import type { OutsideChange } from "./OutsideChange.js";

/**
 * What a read made after the content of a file was shown found, tied to the revision it was compared with.
 */
export interface FoundOutsideChange {
  readonly path: string;
  /** Revision of the content shown when the file was read again. */
  readonly revision: string;
  /** The change; undefined when the read found the content shown to be the latest. */
  readonly change: OutsideChange | undefined;
}
