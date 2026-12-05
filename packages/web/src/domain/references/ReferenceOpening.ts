/**
 * Whether the file a reference names can be opened from its row: how, or why not.
 */
export type ReferenceOpening =
  { readonly kind: "available"; readonly open: () => void } | { readonly kind: "unavailable"; readonly reason: string };
