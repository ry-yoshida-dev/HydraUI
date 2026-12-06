/**
 * Check the widths asked of a pane placed beside an element.
 *
 * @param width - Width asked for.
 * @param minimumWidth - Narrowest pane worth showing.
 * @throws {@link RangeError} If the narrowest width is negative or wider than the width asked for.
 */
export function checkPaneWidths(width: number, minimumWidth: number): void {
  if (!(minimumWidth >= 0) || !(minimumWidth <= width)) {
    throw new RangeError(`Pane widths must satisfy 0 <= minimum width <= width: ${minimumWidth}, ${width}`);
  }
}
