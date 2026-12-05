/**
 * One entry of a {@link PopupMenu}.
 */
export interface MenuItem {
  /** Value passed to `onSelect`, unique within the menu. */
  readonly value: string;
  readonly text: string;
  /** Text shown at the item's right, such as what choosing it would give or why it cannot be chosen. */
  readonly detail?: string | undefined;
  /** Whether the item is the one in effect now, shown as such and not chosen again. */
  readonly isCurrent?: boolean | undefined;
  /** Whether the item cannot be chosen; it stays in the menu, its detail saying why. */
  readonly isDisabled?: boolean | undefined;
}
