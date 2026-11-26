import type { ConfigField } from "@hydra-ui/core";

import type { SheetModel } from "./SheetModel.js";

/**
 * Props of {@link FieldRow}.
 */
export interface FieldRowProps {
  readonly field: ConfigField;
  readonly model: SheetModel;
}
