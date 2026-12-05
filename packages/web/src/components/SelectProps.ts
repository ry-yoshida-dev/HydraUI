import type { ReactNode } from "react";

import type { IconName } from "./icons/IconName.js";

/**
 * Props of {@link Select}.
 */
export interface SelectProps {
  /** Id of the select, for a label elsewhere naming it. */
  readonly id?: string | undefined;
  readonly value: string | undefined;
  /** Called with the value of the option chosen; a select without it cannot be changed, as when disabled. */
  readonly onChange?: ((value: string) => void) | undefined;
  /** Accessible name, where no label names the select. */
  readonly label?: string | undefined;
  /** Why the select cannot be changed; given, it is disabled and its box tells why. */
  readonly disabledReason?: string | undefined;
  /** Glyph before the text. */
  readonly icon?: IconName | undefined;
  /** Class added to the box around the select. */
  readonly className?: string | undefined;
  /** The `option` elements. */
  readonly children: ReactNode;
}
