/**
 * What the sheet lists: every value, what differs from the defaults, or what applying would change.
 */
export type SheetScope = "all" | "edited" | "pending";

/**
 * Scopes in the order the scope switch lists them.
 */
export const SHEET_SCOPES: readonly SheetScope[] = ["all", "edited", "pending"];
