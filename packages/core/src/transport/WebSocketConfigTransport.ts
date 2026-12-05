import type { ClientMessage } from "../protocol/ClientMessage.js";
import { ProtocolError } from "../protocol/ProtocolError.js";
import type { ServerMessage } from "../protocol/ServerMessage.js";
import { ServerMessageParser } from "../protocol/ServerMessageParser.js";
import type { ConfigSocket } from "./ConfigSocket.js";
import type { ConfigTransport } from "./ConfigTransport.js";
import type { TransportListener } from "./TransportListener.js";
import type { WebSocketConfigTransportOptions } from "./WebSocketConfigTransportOptions.js";

const OPEN: number = 1;
const SOCKET_PROTOCOLS: ReadonlySet<string> = new Set(["ws:", "wss:"]);

/**
 * {@link ConfigTransport} over a browser `WebSocket`, reconnecting with exponential backoff.
 */
export class WebSocketConfigTransport implements ConfigTransport {
  private readonly url: string;
  /** The URL without its query and fragment, which may carry the access token, for messages shown to people. */
  private readonly shownUrl: string;
  private readonly createSocket: (url: string) => ConfigSocket;
  private readonly initialRetryMilliseconds: number;
  private readonly maximumRetryMilliseconds: number;
  private readonly parser: ServerMessageParser = new ServerMessageParser();
  private socket: ConfigSocket | undefined;
  private listener: TransportListener | undefined;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private retryMilliseconds: number;
  private isClosed: boolean = false;

  /**
   * @param options - Server address, reconnection delays and the socket to use.
   * @throws {@link SyntaxError} If the URL is not an absolute `ws:` or `wss:` URL.
   * @throws {@link RangeError} If a delay is not positive, or the maximum is below the initial delay.
   */
  constructor(options: WebSocketConfigTransportOptions) {
    const url: URL | undefined = parseUrl(options.url);
    if (url === undefined || !SOCKET_PROTOCOLS.has(url.protocol)) {
      throw new SyntaxError("The URL of the config server must be an absolute ws: or wss: URL");
    }
    const initial: number = options.initialRetryMilliseconds ?? 500;
    const maximum: number = options.maximumRetryMilliseconds ?? 8000;
    if (!(initial > 0) || !(maximum >= initial)) {
      throw new RangeError(`Retry delays must satisfy 0 < initial <= maximum, given: ${initial}, ${maximum}`);
    }
    this.url = options.url;
    this.shownUrl = `${url.protocol}//${url.host}${url.pathname}`;
    this.createSocket = options.createSocket ?? ((address: string): ConfigSocket => new WebSocket(address));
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
    if (this.socket?.readyState !== OPEN) {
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
    const socket: ConfigSocket = this.createSocket(this.url);
    this.socket = socket;
    socket.addEventListener("open", () => {
      this.retryMilliseconds = this.initialRetryMilliseconds;
      listener.onStateChange({ kind: "open" });
    });
    socket.addEventListener("message", (event: { readonly data: unknown }) => {
      if (typeof event.data !== "string") {
        listener.onProtocolError(new ProtocolError("The server sent a binary message"));
        return;
      }
      let message: ServerMessage;
      try {
        message = this.parser.parse(event.data);
      } catch (error: unknown) {
        if (!(error instanceof ProtocolError)) {
          throw error;
        }
        listener.onProtocolError(error);
        return;
      }
      listener.onMessage(message);
    });
    socket.addEventListener("close", (event: { readonly reason: string }) => {
      if (this.isClosed || this.socket !== socket) {
        return;
      }
      const delay: number = this.retryMilliseconds;
      this.retryMilliseconds = Math.min(delay * 2, this.maximumRetryMilliseconds);
      const reason: string = event.reason === "" ? `Cannot reach ${this.shownUrl}` : event.reason;
      listener.onStateChange({ kind: "closed", reason, retryInMilliseconds: delay });
      this.retryTimer = setTimeout(() => this.connect(), delay);
    });
  }
}

function parseUrl(text: string): URL | undefined {
  try {
    return new URL(text);
  } catch {
    return undefined;
  }
}
