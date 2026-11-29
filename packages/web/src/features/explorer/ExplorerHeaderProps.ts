import type { ConnectionState } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * Props of {@link ExplorerHeader}.
 */
export interface ExplorerHeaderProps {
  readonly view: ExplorerView;
  readonly onViewChange: (view: ExplorerView) => void;
  readonly connection: ConnectionState;
  /** Whether each save is also applied. */
  readonly isAutoApply: boolean;
  readonly onAutoApplyChange: (isAutoApply: boolean) => void;
  readonly isFiltering: boolean;
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  readonly onFilterOpen: () => void;
  /** Closes the filter box and clears the filter. */
  readonly onFilterClose: () => void;
  readonly labels: ExplorerLabels;
}
