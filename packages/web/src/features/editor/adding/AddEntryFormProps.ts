import type { FileEntry, ReferenceDestination, ReferenceFolder } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { DraftChangeHandler } from "@/state/DraftChangeHandler.js";

/**
 * Props of {@link AddEntryForm}.
 */
export interface AddEntryFormProps {
  /** Keys leading to the level the key is added at. */
  readonly level: readonly string[];
  /** Keys already at the level, which a new key must not repeat. */
  readonly siblings: readonly FileEntry[];
  /** Folders a reference can be made to; undefined where references cannot be added, below the top of the file. */
  readonly referenceFolders: readonly ReferenceFolder[] | undefined;
  /** Names the file already uses, which the key of a new reference must not repeat. */
  readonly referenceNames: ReadonlySet<string>;
  /** Name of the file, shown in the choice of writing a reference into it. */
  readonly fileName: string;
  /** Add the key or the reference; the reason the file refuses it is shown in the form. */
  readonly onAdd: DraftChangeHandler;
  /** Closes the form, after a key is added or when it is cancelled. */
  readonly onClose: () => void;
  /** The config a new reference would give, for the file it names relative to the config directory. */
  readonly referenceResult: (path: string, destination: ReferenceDestination) => ReactNode;
}
