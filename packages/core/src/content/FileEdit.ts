import type { JsonValue } from "../json/JsonValue.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Change of one key of a YAML file, where `key` lists the keys from the top of the file to the changed one, or of one
 * reference of its defaults list, where `group` is the key of the list's entry as written.
 */
export type FileEdit =
  /** Replace the value of an existing key. */
  | { readonly op: "set"; readonly key: readonly string[]; readonly type: WritableEntryType; readonly value: JsonValue }
  /** Add a value at the end of its mapping. */
  | { readonly op: "add"; readonly key: readonly string[]; readonly type: WritableEntryType; readonly value: JsonValue }
  /** Add an empty mapping at the end of its mapping. */
  | { readonly op: "add"; readonly key: readonly string[]; readonly type: "mapping" }
  /** Remove a key and everything under it. */
  | { readonly op: "remove"; readonly key: readonly string[] }
  /** Choose another option for a reference. */
  | { readonly op: "choose"; readonly group: string; readonly option: string }
  /** Add a reference before `_self_`, or at the end; a file without a defaults list gets one ending with `_self_`. */
  | { readonly op: "include"; readonly group: string; readonly option: string }
  /** Remove a reference. */
  | { readonly op: "exclude"; readonly group: string };
