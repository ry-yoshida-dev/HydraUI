/**
 * Change of one reference of a file's defaults list, where `group` is the reference's identity: its key without the
 * `optional` or `override` keyword, such as `sink@output`. The server changes the entry of that identity.
 */
export type ReferenceEdit =
  /** Choose another option for a reference selecting one option. */
  | { readonly op: "choose"; readonly group: string; readonly option: string }
  /**
   * Add a reference just before or after the entry an identity or `_self_` names, or with neither before `_self_` or at
   * the end; a file without a list gets one ending with `_self_`.
   */
  | ({ readonly op: "include"; readonly group: string; readonly option: string } & ReferencePlacement)
  /** Remove a reference and the comment lines right above it. */
  | { readonly op: "exclude"; readonly group: string };

/**
 * How an included reference is written and where it goes, so that undoing an exclusion writes it back as it was.
 */
export type ReferencePlacement = {
  /** Key with its keywords, such as `optional neck`, naming the same reference as `group`; `group` when absent. */
  readonly key?: string;
  /** Comment lines right above the entry, each as written after its indentation with its `#`. */
  readonly leadingComments?: readonly string[];
} & ({ readonly before?: string; readonly after?: never } | { readonly before?: never; readonly after?: string });
