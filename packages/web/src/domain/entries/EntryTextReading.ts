import type { JsonValue, WritableEntryType } from "@hydra-ui/core";

/**
 * What text left in a key's box saves: nothing, a value of a type, or nothing because the text is not of the key's type.
 */
export type EntryTextReading =
  | { readonly kind: "nothing" }
  | { readonly kind: "value"; readonly type: WritableEntryType; readonly value: JsonValue }
  | { readonly kind: "invalid" };
