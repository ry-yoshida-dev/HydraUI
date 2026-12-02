import type { FileEntry, ReferenceDestination, ReferenceFolder } from "@hydra-ui/core";
import type { ReactNode } from "react";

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
  /** Names the file already uses, which the key of a new reference must not repeat. */
  readonly referenceNames: ReadonlySet<string>;
  /** Name of the file, shown in the choice of writing a reference into it. */
  readonly fileName: string;
  /** Add a reference to a file of a folder, writing its config where chosen. */
  readonly onAddReference: (folder: string, option: string, destination: ReferenceDestination) => string | undefined;
  /** The config a new reference would give, for the file it names relative to the config directory. */
  readonly referenceResult: (path: string, destination: ReferenceDestination) => ReactNode;
  /** Why keys cannot be added, shown on the disabled button; undefined when they can. */
  readonly disabledReason?: string | undefined;
  readonly labels: ExplorerLabels;
}
