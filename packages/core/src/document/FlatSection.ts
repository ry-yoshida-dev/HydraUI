import type { ConfigField } from "./ConfigField.js";
import type { ConfigSection } from "./ConfigSection.js";

/**
 * One section of the config tree listed on its own, with the fields directly under it.
 */
export interface FlatSection {
  readonly section: ConfigSection;
  /** Number of sections above it; 0 for the root, 1 for top-level sections. */
  readonly depth: number;
  /** Paths of the sections above it, outermost first, without the root. */
  readonly ancestors: readonly string[];
  /** Fields directly under the section, in document order. */
  readonly fields: readonly ConfigField[];
}
