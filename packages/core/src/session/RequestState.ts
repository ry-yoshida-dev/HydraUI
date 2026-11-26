/**
 * Progress of the latest compose or apply request.
 */
export type RequestState = { readonly kind: "idle" } | { readonly kind: "pending" } | { readonly kind: "failed"; readonly message: string };

/**
 * State with no request in flight.
 */
export const IDLE_REQUEST: RequestState = { kind: "idle" };
