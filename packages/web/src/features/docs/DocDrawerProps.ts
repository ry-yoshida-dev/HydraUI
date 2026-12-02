import type { ReactNode, RefObject } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link DocDrawer}.
 */
export interface DocDrawerProps {
  /** Element the drawer opens beside, such as the panel holding the editor. */
  readonly anchor: RefObject<HTMLElement | null>;
  /** Names the topic shown; another one scrolls back to the top and takes the focus. */
  readonly topicKey: string;
  readonly title: ReactNode;
  readonly onClose: () => void;
  readonly children: ReactNode;
  readonly labels: ExplorerLabels;
}
