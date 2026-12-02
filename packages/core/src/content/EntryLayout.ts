/**
 * How a key is written in its file beyond its value, read from the file's text, so that a key removed and added back,
 * or a reference excluded and included back, is written as it was.
 */
export interface EntryLayout {
  /**
   * Comment lines right above the key, at its indentation, each as written after the indentation with its `#`. The
   * comment lines that open the file are never the first key's.
   */
  readonly leadingComments: readonly string[];
  /** Spaces before the `#` of the comment at the end of the key's line; undefined without one. */
  readonly commentSpacing: number | undefined;
  /**
   * For the top-level `defaults` key, the comment lines right above each entry of the list, at the indentation of its
   * `- `, by the entry's identity, such as `sink@output`.
   */
  readonly itemLeadingComments: ReadonlyMap<string, readonly string[]>;
}
