/**
 * A level above the one shown, offered to jump back to: the top of the file or a key leading down.
 */
export interface LevelAncestor {
  /** Its depth, as text, naming it among the others whatever its keys hold. */
  readonly value: string;
  /** The file's name for the top, else the key. */
  readonly text: string;
  /** Keys leading to it. */
  readonly level: readonly string[];
}
