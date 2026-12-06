import type { Ref } from "react";

import type { IconName } from "@/components/icons/IconName.js";

/**
 * Props of {@link IconButton}.
 */
export interface IconButtonProps {
  readonly icon: IconName;
  /** Accessible name, also shown as the tooltip. */
  readonly label: string;
  /** Tooltip when it should say more than the label, such as its shortcut. */
  readonly tooltip?: string | undefined;
  readonly onClick: () => void;
  readonly isDisabled?: boolean | undefined;
  readonly isSmall?: boolean | undefined;
  /** Whether what the button shows and hides is shown, for a button folding something; undefined for other buttons. */
  readonly isExpanded?: boolean | undefined;
  /** Id of the element the button shows and hides or acts on. */
  readonly controls?: string | undefined;
  /** The button element, such as to give it the focus back. */
  readonly ref?: Ref<HTMLButtonElement> | undefined;
}
