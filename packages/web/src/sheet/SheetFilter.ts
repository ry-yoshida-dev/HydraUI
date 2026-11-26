import type { SheetScope } from "./SheetScope.js";

/**
 * Filter of the sheet.
 */
export interface SheetFilter {
  /** Text the paths or option names must contain, ignoring case. */
  readonly query: string;
  readonly scope: SheetScope;
}

/**
 * Filter listing everything.
 */
export const NO_FILTER: SheetFilter = { query: "", scope: "all" };
