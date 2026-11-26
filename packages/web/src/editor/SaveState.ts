/**
 * Progress of saving the edits of a file.
 */
export type SaveState = { readonly kind: "idle" } | { readonly kind: "saving" } | { readonly kind: "failed"; readonly message: string };
