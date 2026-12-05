import type { ClientMessage } from "../../src/protocol/ClientMessage.js";
import { ProtocolError } from "../../src/protocol/ProtocolError.js";
import type { ServerMessage } from "../../src/protocol/ServerMessage.js";
import type { ConfigTransport } from "../../src/transport/ConfigTransport.js";
import type { ConnectionState } from "../../src/transport/ConnectionState.js";
import type { TransportListener } from "../../src/transport/TransportListener.js";

/**
 * Transport recording sent messages and letting the test play the server.
 */
export class FakeTransport implements ConfigTransport {
  readonly sent: ClientMessage[] = [];
  isConnected: boolean = false;
  isClosed: boolean = false;
  private listener: TransportListener | undefined;

  open(listener: TransportListener): void {
    this.listener = listener;
  }

  send(message: ClientMessage): boolean {
    if (!this.isConnected) {
      return false;
    }
    this.sent.push(message);
    return true;
  }

  close(): void {
    this.isClosed = true;
  }

  connect(): void {
    this.isConnected = true;
    this.state({ kind: "open" });
  }

  disconnect(): void {
    this.isConnected = false;
    this.state({ kind: "closed", reason: "gone", retryInMilliseconds: 500 });
  }

  /** Report a message that could not be read. */
  fail(message: string): void {
    this.requireListener().onProtocolError(new ProtocolError(message));
  }

  receive(message: ServerMessage): void {
    this.requireListener().onMessage(message);
  }

  lastSent(): ClientMessage {
    const message: ClientMessage | undefined = this.sent.at(-1);
    if (message === undefined) {
      throw new Error("Nothing was sent");
    }
    return message;
  }

  private state(state: ConnectionState): void {
    this.requireListener().onStateChange(state);
  }

  private requireListener(): TransportListener {
    if (this.listener === undefined) {
      throw new Error("The transport is not open");
    }
    return this.listener;
  }
}
