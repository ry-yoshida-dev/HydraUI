import type { ConfigFileContent } from "../content/ConfigFileContent.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";

/**
 * Message sent by the config server.
 */
export type ServerMessage =
  /** Answer to a compose request, or the server's initial config sent on connect (`requestId` null). */
  | { readonly type: "composed"; readonly requestId: number | null; readonly document: ConfigDocument }
  /** A YAML file as it now is, answering a read or edit request; `doc` is left out of answers to edits. */
  | ({ readonly type: "file"; readonly requestId: number; readonly doc: string | null | undefined } & Omit<ConfigFileContent, "doc">)
  /** YAML files added, removed or changed by another client or another program. */
  | { readonly type: "changed"; readonly requestId: null; readonly paths: readonly string[] }
  /** Request that could not be served; `requestId` is null when the request could not be read. */
  | { readonly type: "failed"; readonly requestId: number | null; readonly message: string }
  /** The files do not compose; sent on connect instead of the initial config. */
  | { readonly type: "composeFailed"; readonly message: string };
