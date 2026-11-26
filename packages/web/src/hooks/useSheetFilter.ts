import { useMemo, useState } from "react";

import { NO_FILTER, type SheetFilter } from "../sheet/SheetFilter.js";
import type { SheetScope } from "../sheet/SheetScope.js";
import type { SheetFilterState } from "./SheetFilterState.js";

/**
 * Filter of the sheet.
 *
 * @returns The filter and its setters, stable across renders.
 */
export function useSheetFilter(): SheetFilterState {
  const [filter, setFilter] = useState<SheetFilter>(NO_FILTER);
  const actions = useMemo(
    () => ({
      setQuery: (query: string) => setFilter((previous: SheetFilter) => ({ ...previous, query })),
      setScope: (scope: SheetScope) => setFilter((previous: SheetFilter) => ({ ...previous, scope })),
      clear: () => setFilter(NO_FILTER),
    }),
    [],
  );
  return { filter, ...actions };
}
