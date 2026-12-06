import type { FileDraft, FinalValues } from "@hydra-ui/core";
import type { Ref } from "react";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import type { DraftChangeHandler } from "@/state/DraftChangeHandler.js";

/**
 * Props of {@link LevelForm}.
 */
export interface LevelFormProps {
  /** Keys of the file with the changes not saved yet on top. */
  readonly draft: FileDraft;
  /** Keys leading to the level shown; empty for the top of the file. */
  readonly level: readonly string[];
  /** Path of the file relative to the config directory. */
  readonly filePath: string;
  /** Filter text: only keys of the level that contain it are listed. */
  readonly filter: string;
  /** Element holding the rows, and nothing else of the level, such as to give the focus to the first. */
  readonly rows?: Ref<HTMLDivElement> | undefined;
  /** Rows checked for deletion, only of keys and references the level still has. */
  readonly checked: readonly CheckedEntry[];
  readonly onCheck: (entry: CheckedEntry, isChecked: boolean) => void;
  /** Why keys cannot be deleted; undefined when they can. */
  readonly keysFixedReason: string | undefined;
  /** Change a value or a reference's file; a change the file refuses is reported by the editor. */
  readonly onChange: DraftChangeHandler;
  /** Open a nested key as the level shown. */
  readonly onNavigate: (level: readonly string[]) => void;
  /** The explanation shown, from `useFileDoc`. */
  readonly docs: FileDocHandle;
  readonly docPlacement: DocPlacement;
  /** File names without `.yaml` of each folder of the config directory. */
  readonly optionsByFolder: ReadonlyMap<string, readonly string[]>;
  /** Every file of the config directory. */
  readonly filePaths: ReadonlySet<string>;
  /** What became of each value of the file once the config was composed; undefined while that is not known. */
  readonly finalValues: FinalValues | undefined;
  /** Open another file, such as one a reference names; without it, none can be opened. */
  readonly onOpenFile: ((path: string) => void) | undefined;
}
