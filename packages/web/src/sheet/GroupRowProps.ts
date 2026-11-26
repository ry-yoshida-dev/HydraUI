import type { ConfigGroup } from "@hydra-ui/core";

import type { SheetModel } from "./SheetModel.js";

/**
 * Props of {@link GroupRow}.
 */
export interface GroupRowProps {
  readonly group: ConfigGroup;
  readonly model: SheetModel;
}
