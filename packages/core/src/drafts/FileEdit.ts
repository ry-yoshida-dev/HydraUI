import type { JsonValue } from "../json/JsonValue.js";
import type { ReferenceEdit } from "../references/ReferenceEdit.js";
import type { ValueEntryType } from "../content/ValueEntryType.js";

/**
 * Change of one key of a YAML file, where `key` lists the keys from the top of the file to the changed one, or of one
 * reference of its defaults list. The top-level `defaults` key itself is only changed reference by reference.
 */
export type FileEdit =
  /** Replace the value of an existing key; `other` values are written as YAML mappings and lists. */
  | { readonly op: "set"; readonly key: readonly string[]; readonly type: ValueEntryType; readonly value: JsonValue }
  /** Add a value. */
  | ({ readonly op: "add"; readonly key: readonly string[]; readonly type: ValueEntryType; readonly value: JsonValue } & KeyPlacement)
  /** Add an empty mapping. */
  | ({ readonly op: "add"; readonly key: readonly string[]; readonly type: "mapping" } & KeyPlacement)
  /** Remove a key, everything under it and the comment lines right above it. */
  | { readonly op: "remove"; readonly key: readonly string[] }
  | ReferenceEdit;

/**
 * Where an added key goes and how it is commented, so that undoing a removal writes the key back as it was.
 */
export interface KeyPlacement {
  /** Key of the same mapping the new key goes just before; absent, it goes at the end. */
  readonly before?: string;
  /** Comment at the end of the key's line, without `#`. */
  readonly comment?: string;
  /** Spaces before the `#` of `comment`, at least 1; 2 when absent. Only with `comment`. */
  readonly commentSpacing?: number;
  /** Comment lines right above the key, each as written after its indentation with its `#`. */
  readonly leadingComments?: readonly string[];
}
