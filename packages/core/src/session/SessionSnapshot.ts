import type { ConfigDocument } from "../document/ConfigDocument.js";
import type { ConfigSelection } from "../document/ConfigSelection.js";
import type { ConnectionState } from "../transport/ConnectionState.js";
import type { RequestState } from "./RequestState.js";

/**
 * Immutable state of a {@link ConfigSession}; a new object is made on every change.
 */
export interface SessionSnapshot {
  readonly connection: ConnectionState;
  /**
   * Config composed from {@link SessionSnapshot.selection} and the files as saved; undefined until the server sends the
   * first one, and lagging behind while a composition is pending or after one failed.
   */
  readonly document: ConfigDocument | undefined;
  /** Edits being made, relative to the defaults. */
  readonly selection: ConfigSelection;
  readonly composition: RequestState;
  /** Last message from the server that could not be read. */
  readonly protocolError: string | undefined;
}
