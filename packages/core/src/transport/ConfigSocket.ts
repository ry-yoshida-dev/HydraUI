/**
 * The part of a browser `WebSocket` that {@link WebSocketConfigTransport} uses, so that another socket can stand in.
 */
export interface ConfigSocket {
  /** `1` while open, as `WebSocket.OPEN`. */
  readonly readyState: number;
  send(data: string): void;
  close(): void;
  addEventListener(type: "open", listener: () => void): void;
  addEventListener(type: "message", listener: (event: { readonly data: unknown }) => void): void;
  addEventListener(type: "close", listener: (event: { readonly reason: string }) => void): void;
}
