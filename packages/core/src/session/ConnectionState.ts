import type { TransportState } from "../transport/TransportState.js";

/**
 * State of a session's connection to the config server: its transport's state while the session is open.
 */
export type ConnectionState =
  | TransportState
  /** Not opened yet, or closed by this side; nothing is retried until it is opened. */
  | { readonly kind: "disconnected" };
