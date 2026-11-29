import type { ReactNode } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link DocSplit}.
 */
export interface DocSplitProps {
  readonly title: ReactNode;
  /** Whether only the head is shown, leaving the keys the whole editor. */
  readonly isCollapsed: boolean;
  readonly onCollapsedChange: (isCollapsed: boolean) => void;
  readonly children: ReactNode;
  readonly labels: ExplorerLabels;
}
