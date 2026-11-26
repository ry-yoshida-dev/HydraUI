import type { ConfigField } from "./ConfigField.js";
import type { ConfigGroup } from "./ConfigGroup.js";
import type { SectionSummary } from "./SectionSummary.js";

/**
 * Lookups over one composed config.
 */
export interface DocumentIndex {
  /** Fields by dotted path, in document order. */
  readonly fields: ReadonlyMap<string, ConfigField>;
  /** Sections by dotted path; the root has the empty path. */
  readonly sections: ReadonlyMap<string, SectionSummary>;
  /** Paths of the fields whose interpolation refers to a field or section, by the path referred to. */
  readonly referencedBy: ReadonlyMap<string, readonly string[]>;
  /** Group in use whose option is merged at a section path. */
  readonly groupsBySection: ReadonlyMap<string, ConfigGroup>;
}
