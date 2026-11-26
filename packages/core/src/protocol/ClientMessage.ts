import type { FileEdit } from "../content/FileEdit.js";
import type { ConfigSelection } from "../document/ConfigSelection.js";

/**
 * Message sent to the config server: compose a selection, compose and apply it, or read or edit a YAML file.
 */
export type ClientMessage =
  | { readonly type: "compose" | "apply"; readonly requestId: number; readonly selection: ConfigSelection }
  /** `path` is one of the document's files. */
  | { readonly type: "read"; readonly requestId: number; readonly path: string }
  /** `revision` is the one of the file the edits were made on; they are made in order and saved together. */
  | {
      readonly type: "edit";
      readonly requestId: number;
      readonly path: string;
      readonly revision: string;
      readonly edits: readonly FileEdit[];
    };
