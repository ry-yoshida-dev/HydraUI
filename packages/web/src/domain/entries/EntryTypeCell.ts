import type { WritableEntryType } from "@hydra-ui/core";

/**
 * What the type column of a key holding a value shows: its type, which can be changed, or no type, because the value is
 * an interpolation, is `???`, or is one the form cannot edit.
 */
export type EntryTypeCell =
  | { readonly kind: "typed"; readonly type: WritableEntryType }
  | { readonly kind: "interpolation" }
  | { readonly kind: "missing" }
  | { readonly kind: "other" };
