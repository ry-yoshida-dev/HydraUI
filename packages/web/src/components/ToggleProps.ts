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
  /** Why the switch cannot be turned now; given, it is disabled and its tooltip tells why. */
  readonly disabledReason?: string | undefined;
  /** Id of the switch's input, for a label elsewhere naming it. */
  readonly id?: string | undefined;
}
