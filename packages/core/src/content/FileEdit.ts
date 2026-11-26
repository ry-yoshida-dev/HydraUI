import type { JsonValue } from "../json/JsonValue.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Change of one key of a YAML file; `key` lists the keys from the top of the file to the changed one.
 */
export type FileEdit =
  /** Replace the value of an existing key. */
  | { readonly op: "set"; readonly key: readonly string[]; readonly type: WritableEntryType; readonly value: JsonValue }
  /** Add a value at the end of its mapping. */
  | { readonly op: "add"; readonly key: readonly string[]; readonly type: WritableEntryType; readonly value: JsonValue }
  /** Add an empty mapping at the end of its mapping. */
  | { readonly op: "add"; readonly key: readonly string[]; readonly type: "mapping" }
  /** Remove a key and everything under it. */
  | { readonly op: "remove"; readonly key: readonly string[] };
