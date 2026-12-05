/**
 * Props of {@link Toggle}.
 */
export interface ToggleProps {
  readonly isOn: boolean;
  readonly onChange: (isOn: boolean) => void;
  /** Text beside the switch. */
  readonly text: string;
  /** Accessible name of the switch. */
  readonly label: string;
  readonly tooltip?: string | undefined;
  readonly isAutoFocused?: boolean | undefined;
  readonly isDisabled?: boolean | undefined;
  /** Id of the switch's input, for a label elsewhere naming it. */
  readonly id?: string | undefined;
}
