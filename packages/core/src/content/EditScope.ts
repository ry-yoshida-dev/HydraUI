/** Edit scopes a server can be started with. */
export const EDIT_SCOPES = ["full", "values"] as const;

/**
 * Edits a server accepts: `full` for all of them, `values` for setting the values of existing keys and choosing other
 * options only, so the keys and references of each file stay as written.
 */
export type EditScope = (typeof EDIT_SCOPES)[number];
