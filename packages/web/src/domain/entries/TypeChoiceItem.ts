/**
 * One type in the menu changing a value's type, in words, as {@link typeChoiceItemOf} writes it.
 */
export interface TypeChoiceItem {
  /** The type. */
  readonly value: string;
  /** Name of the type. */
  readonly text: string;
  /** The value the type would give, or why the value cannot become it. */
  readonly detail: string;
  readonly isCurrent?: boolean | undefined;
  readonly isDisabled?: boolean | undefined;
}
