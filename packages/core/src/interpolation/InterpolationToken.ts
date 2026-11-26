/**
 * Piece of an interpolation expression such as `outputs/${run.name}/${now:%Y-%m-%d}`.
 */
export type InterpolationToken =
  | { readonly kind: "text"; readonly text: string }
  /** `${path}`: `path` is absolute, resolved from the relative form (`${..score}`) and without list indices. */
  | { readonly kind: "reference"; readonly expression: string; readonly path: string }
  /** `${name:arguments}`: a resolver call, whose arguments may hold further tokens. */
  | { readonly kind: "resolver"; readonly name: string; readonly arguments: readonly InterpolationToken[] };
