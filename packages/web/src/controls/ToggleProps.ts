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
  readonly tooltip?: string;
  readonly isAutoFocused?: boolean;
  readonly isDisabled?: boolean;
}
