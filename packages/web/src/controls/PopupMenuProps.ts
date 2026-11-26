import type { ReactNode } from "react";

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
}
