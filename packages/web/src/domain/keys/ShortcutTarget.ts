/**
 * The element a shortcut is pressed in, as far as the shortcuts of the explorer care.
 */
export interface ShortcutTarget {
  /** Whether text is typed into it: a text area, an editable element, or an input of text, search or numbers. */
  readonly isTextField: boolean;
  /**
   * Its `data-keeps-undo` attribute: `"false"` where the field shows the value as saved, leaving undo to the panel;
   * undefined, as for most fields, where the field undoes its own typing.
   */
  readonly keepsUndo: string | undefined;
  /** Whether it is inside a modal dialog, such as one asking before keys are deleted. */
  readonly isInModal: boolean;
}
