import type { SheetModel } from "./SheetModel.js";
import type { SheetSection } from "./SheetSection.js";

/**
 * Props of {@link SectionBlock}.
 */
export interface SectionBlockProps {
  readonly section: SheetSection;
  readonly model: SheetModel;
}
