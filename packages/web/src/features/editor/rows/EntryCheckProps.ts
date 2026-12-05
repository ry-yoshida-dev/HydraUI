/**
 * Props of {@link EntryCheck}.
 */
export interface EntryCheckProps {
  /** Accessible name, such as the key's. */
  readonly label: string;
  readonly isChecked: boolean;
  readonly onCheck: (isChecked: boolean) => void;
  /** Why the row cannot be selected; undefined when it can. */
  readonly disabledReason: string | undefined;
}
