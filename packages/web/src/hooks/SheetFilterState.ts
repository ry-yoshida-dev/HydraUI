import type { SheetFilter } from "../sheet/SheetFilter.js";
import type { SheetScope } from "../sheet/SheetScope.js";

/**
 * Filter of the sheet and its setters, see {@link useSheetFilter}.
 */
export interface SheetFilterState {
  readonly filter: SheetFilter;
  readonly setQuery: (query: string) => void;
  readonly setScope: (scope: SheetScope) => void;
  /** Clear the filter, so every value can be scrolled to. */
  readonly clear: () => void;
}
