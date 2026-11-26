import type { ConfigGroup } from "@hydra-ui/core";

import type { SheetModel } from "./SheetModel.js";

/**
 * Props of {@link GroupSelect}.
 */
export interface GroupSelectProps {
  readonly group: ConfigGroup;
  readonly model: SheetModel;
}
