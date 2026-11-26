import type { ClientMessage } from "../protocol/ClientMessage.js";
import type { TransportListener } from "./TransportListener.js";

/**
 * Channel to a config server, kept open by reconnecting until closed.
 */
export interface ConfigTransport {
  /**
   * Start connecting and report to the listener; may be called again after {@link ConfigTransport.close}.
   *
   * @param listener - Receives messages and state changes.
   */
  open(listener: TransportListener): void;

  /**
   * Send a message if connected.
   *
   * @param message - Message to send.
   * @returns Whether the message was sent; false while not connected.
   */
  send(message: ClientMessage): boolean;

  /** Disconnect and stop reconnecting. */
  close(): void;
}
