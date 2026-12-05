/**
 * The level of keys shown of a file, see {@link useLevels}.
 */
export interface LevelNavigation {
  /** Keys leading to the level shown; empty for the top of the file. */
  readonly level: readonly string[];
  /** Show another level of the file. */
  readonly show: (level: readonly string[]) => void;
}
