import type { JsonValue } from "../json/JsonValue.js";
import type { ValueEntryType } from "./ValueEntryType.js";

/**
 * Key of a YAML file holding a value.
 */
export interface FileValueEntry {
  readonly kind: "value";
  readonly key: string;
  readonly type: ValueEntryType;
  /** Value as written: interpolations and `???` stay strings, `other` values are plain JSON. */
  readonly value: JsonValue;
  /** Comment at the end of the key's line, without `#`. */
  readonly comment: string | null;
}
