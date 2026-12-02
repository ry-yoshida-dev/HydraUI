/**
 * Where a new reference writes the config it refers to: under a key of the file, or with no key of its own, either at
 * the level of the file listing it (`@_here_`) or at the top of the whole config (`@_global_`).
 */
export type ReferenceDestination =
  /** Under `key`; written `group: option` when the key is the group, else `group@key: option`. */
  | { readonly kind: "key"; readonly key: string }
  /** Merged into the file's own level: `group@_here_: option`. */
  | { readonly kind: "here" }
  /** Merged into the top of the whole config: `group@_global_: option`. */
  | { readonly kind: "global" };
