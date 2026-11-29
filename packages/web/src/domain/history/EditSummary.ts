import type { JsonValue } from "@hydra-ui/core";

/**
 * What one save changed in a file, short enough to name it in a list of changes.
 */
export type EditSummary =
  /** The value of one key; `before` is undefined when it was not read. */
  | { readonly kind: "value"; readonly key: string; readonly before: JsonValue | undefined; readonly after: JsonValue }
  /** The file chosen for one reference of the defaults list. */
  | { readonly kind: "option"; readonly name: string; readonly before: string | undefined; readonly after: string }
  /** One key, with any keys inside it, or one reference added. */
  | { readonly kind: "added"; readonly key: string }
  /** Keys or references removed. */
  | { readonly kind: "removed"; readonly keys: readonly string[] }
  /** Several changes of different kinds. */
  | { readonly kind: "several"; readonly count: number };
