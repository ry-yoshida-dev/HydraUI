/**
 * State of the connection to the config server.
 */
export type ConnectionState =
  | { readonly kind: "connecting" }
  | { readonly kind: "open" }
  /** Lost or refused; the transport retries after `retryInMilliseconds`. */
  | { readonly kind: "closed"; readonly reason: string; readonly retryInMilliseconds: number }
  /** Closed by this side; nothing is retried until it is opened again. */
  | { readonly kind: "disconnected" };
