/**
 * Line removed from or added to a file's text.
 */
export interface LineChange {
  readonly kind: "removed" | "added";
  /** Line number in the text it belongs to: the old text for removed lines, the new one for added lines. */
  readonly line: number;
  readonly text: string;
}
