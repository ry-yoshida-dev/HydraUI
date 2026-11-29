import type { ConfigFileContent } from "../content/ConfigFileContent.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";

/**
 * Message sent by the config server.
 */
export type ServerMessage =
  /** Answer to a compose request. */
  | { readonly type: "composed"; readonly requestId: number; readonly document: ConfigDocument }
  /** Config the application runs with: sent on connect (`requestId` null) and to every client on each apply. */
  | { readonly type: "applied"; readonly requestId: number | null; readonly document: ConfigDocument }
  /** A YAML file as it now is, answering a read or edit request. */
  | ({ readonly type: "file"; readonly requestId: number } & ConfigFileContent)
  /** YAML files added, removed or changed by another client or another program. */
  | { readonly type: "changed"; readonly requestId: null; readonly paths: readonly string[] }
  /** Request that could not be served; `requestId` is null when the request could not be read. */
  | { readonly type: "failed"; readonly requestId: number | null; readonly message: string };
