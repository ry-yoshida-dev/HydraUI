import type { EntryLayout } from "./EntryLayout.js";
import type { FileEntry } from "./FileEntry.js";

/**
 * Key of a YAML file holding keys.
 */
export interface FileMappingEntry {
  readonly kind: "mapping";
  readonly key: string;
  /** Comment at the end of the key's line, without `#`. */
  readonly comment: string | null;
  /** Keys inside, in the order written. */
  readonly entries: readonly FileEntry[];
  /** How the key is written; absent for a key not read from a file, such as one being added. */
  readonly layout?: EntryLayout;
}
