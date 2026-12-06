import type { FileRead } from "./FileRead.js";

/**
 * A read of a file that answered, loaded or failed, and how it may be taken up.
 */
export interface FileReadAnswer extends FileRead {
  /** Whether the read is still the one wanted: false once the path, the session or the connection changed since. */
  readonly isCurrent: boolean;
  /**
   * Whether content of the file already shown is kept over the answer, so that a newer revision is told as a change
   * made elsewhere rather than replacing the content and any changes made on it.
   */
  readonly shouldKeepShown: boolean;
}
