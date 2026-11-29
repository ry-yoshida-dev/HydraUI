/**
 * One entry of a {@link PopupMenu}.
 */
export interface MenuItem {
  /** Value passed to `onSelect`, unique within the menu. */
  readonly value: string;
  readonly text: string;
}
