/**
 * What a key pressed on a row of the file tree does:
 *
 * - `focus`: moves the focus to the row of `path`.
 * - `expand` and `collapse`: unfolds or folds the directory of `path`, keeping the focus on it.
 */
export type TreeMove =
  | { readonly kind: "focus"; readonly path: string }
  | { readonly kind: "expand"; readonly path: string }
  | { readonly kind: "collapse"; readonly path: string };
