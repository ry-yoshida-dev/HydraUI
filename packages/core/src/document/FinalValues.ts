import type { FinalValue } from "./FinalValue.js";

/**
 * Final values of the keys of one file, see {@link finalValuesOf}.
 */
export interface FinalValues {
  /**
   * What became of the value written at a key of the file.
   *
   * @param path - Keys leading to the key in the file.
   * @returns Its final value, or undefined where the config as composed does not hold the key as a value, as for a
   *   file it does not load.
   */
  readonly of: (path: readonly string[]) => FinalValue | undefined;
}
