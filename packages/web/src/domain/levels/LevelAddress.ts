/**
 * A level of keys of a file: the file, and the keys leading to the level from its top. Saving gives the file a new
 * revision, so a level is told by its path alone and stays the same across saves.
 */
export interface LevelAddress {
  /** File relative to the config directory; empty while none is read. */
  readonly filePath: string;
  /** Keys leading to the level; empty for the top of the file. */
  readonly level: readonly string[];
}
