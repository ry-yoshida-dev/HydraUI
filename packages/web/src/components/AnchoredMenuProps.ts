import type { ReactNode, RefObject } from "react";

import type { PopupAlignment } from "@/domain/placement/PopupAlignment.js";

/**
 * Props of {@link AnchoredMenu}.
 */
export interface AnchoredMenuProps {
  /** Id of the menu, for the button's `aria-controls`. */
  readonly id: string;
  /** Button that opened the menu, which it sits by and gives the focus back to. */
  readonly opener: RefObject<HTMLElement | null>;
  readonly onClose: () => void;
  /** Accessible name of the menu, where no heading names it. */
  readonly label?: string | undefined;
  /** Heading shown above the items, naming the menu. */
  readonly heading?: string | undefined;
  /** Shown below the items, outside the menu, such as a count read out as it changes. */
  readonly footer?: ReactNode;
  /** How the menu lines up with the button; right edges together when undefined. */
  readonly alignment?: PopupAlignment | undefined;
  /** Whether the arrow keys go round from the last item to the first and back; otherwise they stop at the ends. */
  readonly isWrapping: boolean;
  /** Class added to the popup, such as for its width. */
  readonly className?: string | undefined;
  /** The items, elements with `role=menuitem`. */
  readonly children: ReactNode;
}
