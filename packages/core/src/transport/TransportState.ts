/**
 * State of a transport's connection to the config server, as it reports it while open.
 */
export type TransportState =
  | { readonly kind: "connecting" }
  | { readonly kind: "open" }
  /** Lost or refused; the transport retries after `retryInMilliseconds`. */
  | { readonly kind: "closed"; readonly reason: string; readonly retryInMilliseconds: number };
