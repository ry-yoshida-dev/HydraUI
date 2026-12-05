import type { JsonValue, WritableEntryType } from "@hydra-ui/core";

/**
 * One type in the menu changing a value's type: the type it has, one it can become with the value it would hold, or one
 * it cannot become.
 */
export type TypeChoice =
  | { readonly kind: "current"; readonly type: WritableEntryType }
  | { readonly kind: "available"; readonly type: WritableEntryType; readonly value: JsonValue }
  | { readonly kind: "unavailable"; readonly type: WritableEntryType };
