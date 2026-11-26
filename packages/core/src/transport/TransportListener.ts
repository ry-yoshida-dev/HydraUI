import type { ServerMessage } from "../protocol/ServerMessage.js";
import type { ConnectionState } from "./ConnectionState.js";

/**
 * Receiver of what a {@link ConfigTransport} observes.
 */
export interface TransportListener {
  onMessage(message: ServerMessage): void;
  onStateChange(state: ConnectionState): void;
  /** A message could not be read; the connection stays open. */
  onProtocolError(error: Error): void;
}
