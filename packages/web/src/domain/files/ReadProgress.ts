/**
 * Progress of reading something from the config server, such as a file's content or its text.
 */
export type ReadProgress<T> =
  | { readonly kind: "idle" }
  | { readonly kind: "loading" }
  | { readonly kind: "loaded"; readonly value: T }
  | { readonly kind: "failed"; readonly message: string };
