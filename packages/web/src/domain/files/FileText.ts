/**
 * Progress of reading a config file's text.
 */
export type FileText =
  | { readonly kind: "idle" }
  | { readonly kind: "loading" }
  | { readonly kind: "loaded"; readonly text: string }
  | { readonly kind: "failed"; readonly message: string };
