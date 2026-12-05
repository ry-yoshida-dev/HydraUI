import type { ConfigSession, FileDraft } from "@hydra-ui/core";
import type { RefObject } from "react";

import type { DraftChangeHandler } from "@/state/DraftChangeHandler.js";

/**
 * Props of {@link AddEntrySlot}.
 */
export interface AddEntrySlotProps {
  /** Session the config a new reference would give is read through. */
  readonly session: ConfigSession;
  /** Keys of the file as edited. */
  readonly draft: FileDraft;
  /** Keys leading to the level shown; empty for the top of the file. */
  readonly level: readonly string[];
  /** Path of the file relative to the config directory. */
  readonly filePath: string;
  readonly fileName: string;
  /** Dotted path the file is merged at; undefined when the config does not load it. */
  readonly filePackage: string | undefined;
  /** Keys at the top of the config as composed. */
  readonly topKeys: ReadonlySet<string>;
  /** File names without `.yaml` of each folder of the config directory. */
  readonly optionsByFolder: ReadonlyMap<string, readonly string[]>;
  /** Why keys cannot be added; undefined when they can. */
  readonly keysFixedReason: string | undefined;
  /** Whether the form is open in place of the button. */
  readonly isAdding: boolean;
  readonly onAddingChange: (isAdding: boolean) => void;
  readonly onAdd: DraftChangeHandler;
  /** The button opening the form, for the focus to come back to. */
  readonly addButton: RefObject<HTMLButtonElement | null>;
}
