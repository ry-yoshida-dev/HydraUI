import type { JsonValue, WritableEntryType } from "@hydra-ui/core";

/**
 * What leaving a key's box does with the text in it: shows the value again where the text saves nothing, keeps the
 * value where the text says it already, or changes it.
 */
export type EntryTextCommit =
  | { readonly kind: "reset" }
  | { readonly kind: "kept" }
  | { readonly kind: "changed"; readonly type: WritableEntryType; readonly value: JsonValue };
