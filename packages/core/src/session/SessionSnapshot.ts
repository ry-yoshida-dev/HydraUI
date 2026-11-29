import type { ConfigDocument } from "../document/ConfigDocument.js";
import type { ConfigSelection } from "../document/ConfigSelection.js";
import type { ConnectionState } from "../transport/ConnectionState.js";
import type { RequestState } from "./RequestState.js";

/**
 * Immutable state of a {@link ConfigSession}; a new object is made on every change.
 */
export interface SessionSnapshot {
  readonly connection: ConnectionState;
  /** Config the application runs with; undefined until the server sends it. */
  readonly applied: ConfigDocument | undefined;
  /** Config composed from {@link SessionSnapshot.selection}; it lags behind while a composition is pending or after one failed. */
  readonly draft: ConfigDocument | undefined;
  /** Edits being made, relative to the defaults. */
  readonly selection: ConfigSelection;
  readonly composition: RequestState;
  readonly application: RequestState;
  /** Whether every edit is applied as soon as it composes. */
  readonly isLiveApply: boolean;
  /** Whether the config composed from the edits and the files as saved differs from the applied one. */
  readonly hasPendingChanges: boolean;
  /** Last message from the server that could not be read. */
  readonly protocolError: string | undefined;
}
