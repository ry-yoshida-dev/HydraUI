/**
 * Words of a language naming changes, from which {@link formatEditSummary} writes each one.
 */
export interface EditSummaryWords {
  /** One key, with any keys inside it, or one reference added. */
  readonly addedSummary: (key: string) => string;
  /** Keys or references removed. */
  readonly removedSummary: (keys: readonly string[]) => string;
  /** Several changes of different kinds. */
  readonly severalSummary: (count: number) => string;
}
