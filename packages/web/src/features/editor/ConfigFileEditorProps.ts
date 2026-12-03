import type { ConfigSession } from "@hydra-ui/core";
import type { CSSProperties, RefObject } from "react";

import type { EditRecorder } from "@/behaviors/EditRecorder.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { Language } from "@/domain/labels/Language.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";

/**
 * Props of {@link ConfigFileEditor}.
 */
export interface ConfigFileEditorProps {
  /** Session the file is read and saved through. */
  readonly session: ConfigSession;
  /** File relative to the config directory; undefined shows a prompt to choose one. */
  readonly path: string | undefined;
  /** Whether the current config loads the file; false marks it unused. */
  readonly isInUse?: boolean | undefined;
  /** Open another file of the config directory, such as one a reference points at; without it, they cannot be opened. */
  readonly onOpenFile?: ((path: string) => void) | undefined;
  /** File this one was opened from through a reference; the header offers a button back to it at the top of the file. */
  readonly openedFrom?: string | undefined;
  /** Go back to {@link openedFrom}. */
  readonly onReturn?: (() => void) | undefined;
  /** Where each save is reported to be undone, such as the explorer's history; without it, none is. */
  readonly recorder?: EditRecorder | undefined;
  /** Filter text: only keys of the level shown that contain it are listed. */
  readonly filter?: string | undefined;
  /**
   * Where the explanation of a key or of the file opens, for files the server has explanations of: `inline` under the
   * key's row, `beside` the panel over the application's view, `page` in place of the keys, or `split`
   * in the lower half of the editor. Default `beside`.
   */
  readonly docPlacement?: DocPlacement | undefined;
  /** Element an explanation opened `beside` sits next to, such as the whole panel; the editor itself without it. */
  readonly docAnchor?: RefObject<HTMLElement | null> | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: Language | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  /** Size the editor here; it fills the box it is given and scrolls inside. */
  readonly style?: CSSProperties | undefined;
}
