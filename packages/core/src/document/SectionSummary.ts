/**
 * What a section holds, as shown on its heading.
 */
export interface SectionSummary {
  readonly path: string;
  /** Fields anywhere under the section. */
  readonly fieldCount: number;
  /** Class or function named by the section's `_target_`, instantiated by `hydra.utils.instantiate`. */
  readonly target: string | undefined;
  /** Whether `_partial_` is true, so instantiation returns a partial function. */
  readonly isPartial: boolean;
}
