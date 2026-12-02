import type { ClientMessage } from "../protocol/ClientMessage.js";
import type { ServerMessage } from "../protocol/ServerMessage.js";
import { ServerMessageParser } from "../protocol/ServerMessageParser.js";
import type { ConfigTransport } from "./ConfigTransport.js";
import type { TransportListener } from "./TransportListener.js";
import type { WebSocketConfigTransportOptions } from "./WebSocketConfigTransportOptions.js";

/**
 * {@link ConfigTransport} over a browser `WebSocket`, reconnecting with exponential backoff.
 */
export class WebSocketConfigTransport implements ConfigTransport {
  private readonly url: string;
  private readonly initialRetryMilliseconds: number;
  private readonly maximumRetryMilliseconds: number;
  private readonly parser: ServerMessageParser = new ServerMessageParser();
  private socket: WebSocket | undefined;
  private listener: TransportListener | undefined;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private retryMilliseconds: number;
  private isClosed: boolean = false;

  /**
   * @param options - Server address and reconnection delays.
   * @throws {@link RangeError} If the URL is empty, a delay is not positive, or the maximum is below the initial delay.
   */
  constructor(options: WebSocketConfigTransportOptions) {
    if (options.url.trim() === "") {
      throw new RangeError("The URL of the config server is required");
    }
    const initial: number = options.initialRetryMilliseconds ?? 500;
    const maximum: number = options.maximumRetryMilliseconds ?? 8000;
    if (!(initial > 0) || !(maximum >= initial)) {
      throw new RangeError(`Retry delays must satisfy 0 < initial <= maximum, given: ${initial}, ${maximum}`);
    }
    this.url = options.url;
    this.initialRetryMilliseconds = initial;
    this.maximumRetryMilliseconds = maximum;
    this.retryMilliseconds = initial;
  }

  /**
   * Start connecting, as {@link ConfigTransport.open} describes.
   *
   * @param listener - Receives messages and state changes.
   * @throws {@link DOMException} Named `InvalidStateError` if the transport is open already.
   */
  open(listener: TransportListener): void {
    if (this.listener !== undefined && !this.isClosed) {
      throw new DOMException("The transport is already open", "InvalidStateError");
    }
    this.isClosed = false;
    this.listener = listener;
    this.retryMilliseconds = this.initialRetryMilliseconds;
    this.connect();
  }

  send(message: ClientMessage): boolean {
    if (this.socket?.readyState !== WebSocket.OPEN) {
      return false;
    }
    this.socket.send(JSON.stringify(message));
    return true;
  }

  close(): void {
    this.isClosed = true;
    clearTimeout(this.retryTimer);
    this.socket?.close();
    this.socket = undefined;
  }

  private connect(): void {
    const listener: TransportListener | undefined = this.listener;
    if (this.isClosed || listener === undefined) {
      return;
    }
    listener.onStateChange({ kind: "connecting" });
    const socket: WebSocket = new WebSocket(this.url);
    this.socket = socket;
    socket.addEventListener("open", () => {
      this.retryMilliseconds = this.initialRetryMilliseconds;
      listener.onStateChange({ kind: "open" });
    });
    socket.addEventListener("message", (event: MessageEvent<unknown>) => {
      if (typeof event.data !== "string") {
        listener.onProtocolError(new Error("The server sent a binary message"));
        return;
      }
      let message: ServerMessage;
      try {
        message = this.parser.parse(event.data);
      } catch (error: unknown) {
        listener.onProtocolError(error instanceof Error ? error : new Error(String(error)));
        return;
      }
      listener.onMessage(message);
    });
    socket.addEventListener("close", (event: CloseEvent) => {
      if (this.isClosed || this.socket !== socket) {
        return;
      }
      const delay: number = this.retryMilliseconds;
      this.retryMilliseconds = Math.min(delay * 2, this.maximumRetryMilliseconds);
      listener.onStateChange({ kind: "closed", reason: event.reason || `Cannot reach ${this.url}`, retryInMilliseconds: delay });
      this.retryTimer = setTimeout(() => this.connect(), delay);
    });
  }
}
