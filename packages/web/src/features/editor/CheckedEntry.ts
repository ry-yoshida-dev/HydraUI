/**
 * A row checked for deletion: a key of the level shown, or a reference of the file's defaults list by its key there.
 */
export type CheckedEntry = { readonly kind: "key"; readonly key: string } | { readonly kind: "reference"; readonly key: string };
