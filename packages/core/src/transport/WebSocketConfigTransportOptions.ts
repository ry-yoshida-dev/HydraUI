/**
 * Options of {@link WebSocketConfigTransport}.
 */
export interface WebSocketConfigTransportOptions {
  /** Address of the config server, such as `ws://localhost:8766`. */
  readonly url: string;
  /** Delay before the first reconnection attempt. Default 500 ms. */
  readonly initialRetryMilliseconds?: number;
  /** Longest delay between reconnection attempts; delays double up to it. Default 8000 ms. */
  readonly maximumRetryMilliseconds?: number;
}
