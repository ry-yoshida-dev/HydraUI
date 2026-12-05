import type { ConfigField } from "./ConfigField.js";

/**
 * A key of a file where the config as composed holds it: one of the places the file is loaded at.
 */
export interface FinalPlacement {
  /** Keys leading to the field: the package the file is loaded at, then the key's path in the file. */
  readonly keys: readonly string[];
  /** The field as composed, with its final value. */
  readonly field: ConfigField;
}
