/**
 * Part of a file's explanation about one key.
 */
export interface DocSection {
  /** Path of the key from the top of the file, joined with `.`, or the key of a reference of the defaults list. */
  readonly key: string;
  /** Title written after the key in the heading; null if the heading names the key only. */
  readonly title: string | null;
  /** Markdown under the heading, without it. */
  readonly markdown: string;
}
