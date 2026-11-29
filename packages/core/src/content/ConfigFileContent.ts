import type { EditScope } from "./EditScope.js";
import type { FileEntry } from "./FileEntry.js";

/**
 * A YAML file of the config directory as the server last read or saved it.
 */
export interface ConfigFileContent {
  /** Path relative to the config directory. */
  readonly path: string;
  readonly text: string;
  /** Fingerprint of the text, sent back with edits so that a file changed meanwhile is not overwritten. */
  readonly revision: string;
  /** Keys of the file in the order written; null when the top of the file is not a mapping, so it cannot be edited. */
  readonly entries: readonly FileEntry[] | null;
  /** Edits the server accepts of the file. */
  readonly editScope: EditScope;
  /** Markdown explaining the file, see {@link parseFileDoc}; null if it has none. */
  readonly doc: string | null;
}
