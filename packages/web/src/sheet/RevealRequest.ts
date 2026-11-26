/**
 * Request to scroll to and highlight one element of the sheet, such as the value a reference points to.
 */
export interface RevealRequest {
  /** `data-reveal` value of the element: a dotted config path, or {@link groupRevealKey} of a group row. */
  readonly key: string;
  /** Increases with every request, so asking for the same element again still reveals it. */
  readonly serial: number;
}

/**
 * `data-reveal` value of a group row, apart from the config paths.
 *
 * @param group - Group key.
 * @returns The key.
 */
export function groupRevealKey(group: string): string {
  return `group:${group}`;
}
