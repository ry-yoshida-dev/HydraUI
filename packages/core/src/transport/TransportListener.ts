import type { ProtocolError } from "../protocol/ProtocolError.js";
import type { ServerMessage } from "../protocol/ServerMessage.js";
import type { TransportState } from "./TransportState.js";

/**
 * Receiver of what a {@link ConfigTransport} observes.
 */
export interface TransportListener {
  onMessage(message: ServerMessage): void;
  onStateChange(state: TransportState): void;
  /** A message could not be read; the connection stays open. */
  onProtocolError(error: ProtocolError): void;
}
