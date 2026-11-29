/**
 * Progress of saving the changes of a file.
 */
export type AutoSaveState = { readonly kind: "idle" } | { readonly kind: "saving" } | { readonly kind: "failed"; readonly message: string };
