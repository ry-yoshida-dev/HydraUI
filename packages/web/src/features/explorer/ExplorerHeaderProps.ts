import type { ConnectionState } from "@hydra-ui/core";
import type { RefObject } from "react";

import type { EditStep } from "@/domain/history/EditStep.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * Props of {@link ExplorerHeader}.
 */
export interface ExplorerHeaderProps {
  readonly view: ExplorerView;
  readonly onViewChange: (view: ExplorerView) => void;
  readonly connection: ConnectionState;
  readonly isFiltering: boolean;
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  /** The filter box while it is shown, such as to give it the focus again. */
  readonly filterInput: RefObject<HTMLInputElement | null>;
  readonly onFilterOpen: () => void;
  /** Closes the filter box and clears the filter. */
  readonly onFilterClose: () => void;
  /** Steps of the panel that can be undone, the latest last. */
  readonly undoSteps: readonly EditStep[];
  /** Steps of the panel that can be made again, the latest undone last. */
  readonly redoSteps: readonly EditStep[];
  readonly onUndo: (count: number) => void;
  readonly onRedo: () => void;
}
