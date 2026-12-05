import type { ReactNode } from "react";

import type { PopupAlignment } from "@/domain/placement/PopupAlignment.js";
import type { MenuItem } from "./MenuItem.js";

/**
 * Props of {@link PopupMenu}.
 */
export interface PopupMenuProps {
  /** Content of the button opening the menu. */
  readonly trigger: ReactNode;
  /** Accessible name of the button, also its tooltip. */
  readonly label: string;
  readonly items: readonly MenuItem[];
  readonly onSelect: (value: string) => void;
  /** Heading shown above the items; none when undefined. */
  readonly heading?: string | undefined;
  /** Class of the button opening the menu; `hui-menu-button` when undefined. */
  readonly buttonClassName?: string | undefined;
  /** How the menu lines up with the button; right edges together when undefined. */
  readonly alignment?: PopupAlignment | undefined;
}
