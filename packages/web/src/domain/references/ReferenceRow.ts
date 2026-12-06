/**
 * What the row of a reference shows, see {@link referenceRowOf}.
 */
export interface ReferenceRow {
  /** File or files the reference selects, as file names. */
  readonly files: string;
  /** Options its select offers, the one chosen among them. */
  readonly choices: readonly string[];
  /** Why another file cannot be chosen; undefined where one can. */
  readonly fixedReason: string | undefined;
}
