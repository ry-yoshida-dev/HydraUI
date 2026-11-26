import type { FlatSection } from "@hydra-ui/core";

import type { SheetModel } from "./SheetModel.js";

/**
 * Props of {@link SectionNavigator}.
 */
export interface SectionNavigatorProps {
  /** Every section of the draft, in document order. */
  readonly sections: readonly FlatSection[];
  /** Paths of the sections the sheet lists. */
  readonly listedPaths: readonly string[];
  /** Path of the section at the top of the sheet. */
  readonly activePath: string | undefined;
  readonly model: SheetModel;
}
