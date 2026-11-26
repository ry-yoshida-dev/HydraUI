import type { ReactNode } from "react";

/**
 * One choice of a {@link SegmentedControl}.
 */
export interface SegmentOption {
  readonly value: string;
  readonly content: ReactNode;
  /** Accessible name when the content is not plain text. */
  readonly label: string;
  readonly tooltip?: string | undefined;
  /** Extra state shown on the segment, such as `default` or `running`, as `data-*` flags. */
  readonly marks?: Readonly<Record<string, boolean>>;
}
