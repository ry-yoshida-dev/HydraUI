import type { ReactNode } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { SaveProgress } from "@/state/SaveProgress.js";
import type { EditorView } from "@/features/editor/EditorView.js";

/**
 * Props of {@link EditorHeader}.
 */
export interface EditorHeaderProps {
  /** Path of the file relative to the config directory. */
  readonly path: string;
  /** Keys leading to the level shown; empty for the top of the file. */
  readonly level: readonly string[];
  readonly isInUse: boolean | undefined;
  readonly view: EditorView;
  readonly onViewChange: (view: EditorView) => void;
  readonly onNavigate: (level: readonly string[]) => void;
  /** Keys checked for deletion; undefined when nothing can be deleted, as in the YAML view. */
  readonly checkedCount: number | undefined;
  readonly onDelete: () => void;
  /** Why checked keys cannot be deleted, shown on the disabled button; undefined when they can. */
  readonly deleteDisabledReason?: string | undefined;
  /** Button opening the explanation of the file; undefined when it has none. */
  readonly docButton?: ReactNode;
  /** File this one was opened from through a reference, offered as a button back at the top of the file. */
  readonly returnTo?: { readonly path: string; readonly onReturn: () => void } | undefined;
  /** How saving the file's changes goes. */
  readonly saveProgress: SaveProgress;
  readonly labels: ExplorerLabels;
}
