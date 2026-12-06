/**
 * Difference between a draft and the file its edits would save, because no edit can express it:
 *
 * - `comment`: a comment changed on a key that stays; edits write comments only on keys they add.
 * - `references`: a defaults list the reference edits do not rebuild as drafted, such as a reference selecting several
 *   options added back or changed, or an entry added between items no edit can name, such as two plain strings.
 */
export interface UnsavableChange {
  /** Keys from the top of the file to the key; `["defaults"]` for the defaults list. */
  readonly key: readonly string[];
  readonly reason: "comment" | "references";
}
