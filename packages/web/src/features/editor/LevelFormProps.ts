import type { ConfigSession, FileDraft, FinalValues } from "@hydra-ui/core";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { DraftChange } from "@/state/DraftChange.js";
import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";

/**
 * Props of {@link LevelForm}.
 */
export interface LevelFormProps {
  /** Session the config a new reference would give is read through. */
  readonly session: ConfigSession;
  /** Keys of the file with the changes not saved yet on top. */
  readonly draft: FileDraft;
  /** Keys leading to the level shown; empty for the top of the file. */
  readonly level: readonly string[];
  /** Path of the file relative to the config directory. */
  readonly filePath: string;
  readonly fileName: string;
  /** Filter text: only keys of the level that contain it are listed. */
  readonly filter: string;
  /** Rows checked for deletion, only of keys and references the level still has. */
  readonly checked: readonly CheckedEntry[];
  readonly onCheck: (entry: CheckedEntry, isChecked: boolean) => void;
  /** Why keys cannot be added or deleted; undefined when they can. */
  readonly keysFixedReason: string | undefined;
  /** Change a value or a reference's file; a change the file refuses is reported by the editor. */
  readonly onChange: (change: DraftChange) => void;
  /** Add a key or a reference; returns why the file refuses it, which the form adding it shows. */
  readonly onAdd: (change: DraftChange) => string | undefined;
  /** Open a nested key as the level shown. */
  readonly onNavigate: (level: readonly string[]) => void;
  /** Whether the form adding a key is open in place of its button. */
  readonly isAdding: boolean;
  readonly onAddingChange: (isAdding: boolean) => void;
  /** The explanation shown, from `useFileDoc`. */
  readonly docs: FileDocHandle;
  readonly docPlacement: DocPlacement;
  /** File names without `.yaml` of each folder of the config directory. */
  readonly optionsByFolder: ReadonlyMap<string, readonly string[]>;
  /** Every file of the config directory. */
  readonly filePaths: ReadonlySet<string>;
  /** Dotted path the file is merged at; undefined when the config does not load it. */
  readonly filePackage: string | undefined;
  /** Keys at the top of the config as composed. */
  readonly topKeys: ReadonlySet<string>;
  /** What became of each value of the file once the config was composed; undefined while that is not known. */
  readonly finalValues: FinalValues | undefined;
  /** Open another file, such as one a reference names; without it, none can be opened. */
  readonly onOpenFile: ((path: string) => void) | undefined;
  readonly labels: ExplorerLabels;
}
