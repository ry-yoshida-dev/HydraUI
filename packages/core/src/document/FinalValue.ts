import type { FinalOverride } from "./FinalOverride.js";
import type { FinalPlacement } from "./FinalPlacement.js";

/**
 * What became of the value a file writes for a key once the config is composed:
 *
 * - `inEffect`: the value written is the final one, and plain.
 * - `overridden`: a later config overrode it, at each place listed; where a file is loaded more than once, any
 *   overridden place counts.
 * - `resolved`: it is an interpolation, resolved at each place listed.
 * - `unresolved`: it is an interpolation that cannot be resolved at the places listed, each field saying why.
 * - `missing`: it is `???`, and nothing gives it a value.
 */
export type FinalValue =
  | { readonly kind: "inEffect" }
  | { readonly kind: "overridden"; readonly overrides: readonly FinalOverride[] }
  | { readonly kind: "resolved"; readonly placements: readonly FinalPlacement[] }
  | { readonly kind: "unresolved"; readonly placements: readonly FinalPlacement[] }
  | { readonly kind: "missing" };
