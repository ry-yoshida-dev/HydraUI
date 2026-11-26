/**
 * Value representable in JSON, as exchanged with the server.
 */
export type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue };
