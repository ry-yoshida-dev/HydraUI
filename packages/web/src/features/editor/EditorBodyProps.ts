import type { ConfigFileContent, FileDraft } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import type { ReadProgress } from "@/domain/files/ReadProgress.js";
import type { EditorView } from "./EditorView.js";

/**
 * Props of {@link EditorBody}.
 */
export interface EditorBodyProps {
  /** Progress of reading the file. */
  readonly file: ReadProgress<ConfigFileContent>;
  /** Keys of the file with the changes not saved yet on top; undefined where the file is not a mapping of keys. */
  readonly draft: FileDraft | undefined;
  readonly view: EditorView;
  readonly docs: FileDocHandle;
  readonly docPlacement: DocPlacement;
  /** Text of the button leaving an explanation shown in place of the keys. */
  readonly backLabel: string;
  /** The rows of the level shown and the form adding to them, for the file as read and its keys. */
  readonly renderForm: (loaded: ConfigFileContent, draft: FileDraft) => ReactNode;
}
