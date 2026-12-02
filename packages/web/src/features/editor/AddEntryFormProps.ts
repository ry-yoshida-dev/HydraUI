import type { FileEntry, ReferenceFolder } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link AddEntryForm}.
 */
export interface AddEntryFormProps {
  readonly isOpen: boolean;
  /** Keys already at this level, which a new key must not repeat. */
  readonly siblings: readonly FileEntry[];
  readonly onOpen: () => void;
  readonly onClose: () => void;
  /** Add the key; returns why the file cannot take it, which the form shows, or undefined once it is added. */
  readonly onAdd: (entry: FileEntry) => string | undefined;
  /** Folders a reference can be made to; undefined where references cannot be added, below the top of the file. */
  readonly referenceFolders: readonly ReferenceFolder[] | undefined;
  /** Add a reference to a file of a folder; the key is the folder's name. */
  readonly onAddReference: (folder: string, option: string) => string | undefined;
  /** Why keys cannot be added, shown on the disabled button; undefined when they can. */
  readonly disabledReason?: string | undefined;
  readonly labels: ExplorerLabels;
}
