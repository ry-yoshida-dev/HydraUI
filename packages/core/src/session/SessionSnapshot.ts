import type { ConfigDocument } from "../document/ConfigDocument.js";
import type { ConnectionState } from "../transport/ConnectionState.js";
import type { ProtocolProblem } from "./ProtocolProblem.js";
import type { RequestState } from "./RequestState.js";

/**
 * Immutable state of a {@link ConfigSession}; a new object is made on every change.
 */
export interface SessionSnapshot {
  readonly connection: ConnectionState;
  /**
   * Config composed from the files as saved; undefined until the server sends the first one, and lagging behind while
   * a composition is pending or after one failed.
   */
  readonly document: ConfigDocument | undefined;
  /** Progress of composing the config again after a file was saved or changed. */
  readonly composition: RequestState;
  /** Latest breach of the protocol on the current connection; cleared when a connection opens and on close. */
  readonly protocolProblem: ProtocolProblem | undefined;
}
