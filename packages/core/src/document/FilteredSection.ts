import type { ConfigField } from "./ConfigField.js";
import type { ConfigSection } from "./ConfigSection.js";

/**
 * Section with only the fields and subsections a filter keeps.
 */
export interface FilteredSection {
  readonly section: ConfigSection;
  readonly fields: readonly ConfigField[];
  readonly sections: readonly FilteredSection[];
}
