import type { SegmentOption } from "./SegmentOption.js";

/**
 * Props of {@link SegmentedControl}.
 */
export interface SegmentedControlProps {
  readonly options: readonly SegmentOption[];
  readonly value: string;
  readonly onChange: (value: string) => void;
  /** Accessible name of the group. */
  readonly label: string;
  /** Wrap segments onto further lines as chips instead of keeping one joined row. */
  readonly isWrapping?: boolean | undefined;
}
