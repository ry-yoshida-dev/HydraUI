import type { JsonValue } from "../json/JsonValue.js";
import type { ValueType } from "./ValueType.js";

/**
 * Leaf of the composed config, edited by one control.
 */
export interface ConfigField {
  readonly kind: "field";
  /** Last key of the path. */
  readonly key: string;
  /** Dotted path from the top of the composed config, such as `optimizer.lr`. */
  readonly path: string;
  /** Config path of the loaded config that wrote the value, as in the sources; `null` when none did, as for a value only a structured config sets. */
  readonly writer: string | null;
  readonly type: ValueType;
  /** Resolved value; `null` when missing or unresolvable. Non-finite floats are `"NaN"`, `"Infinity"` or `"-Infinity"`. */
  readonly value: JsonValue;
  /** Names an enum field accepts; empty for other types. */
  readonly choices: readonly string[];
  /** Interpolation expression the value comes from, such as `${model.width}`. */
  readonly interpolation: string | undefined;
  /** Why the interpolation could not be resolved. */
  readonly resolutionError: string | undefined;
  /** Whether the value is `???`, which the application must be given. */
  readonly isMissing: boolean;
}
