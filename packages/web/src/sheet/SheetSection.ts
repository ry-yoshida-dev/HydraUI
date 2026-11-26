import type { ConfigField, ConfigGroup } from "@hydra-ui/core";

/**
 * One section as the sheet lists it: headed by its path, starting with the groups chosen there, then its own values.
 */
export interface SheetSection {
  /** Dotted path; empty for the top level. */
  readonly path: string;
  readonly key: string;
  /** Number of sections above it; 0 for the top level. */
  readonly depth: number;
  /** Paths of the sections above it, outermost first. */
  readonly ancestors: readonly string[];
  /** Groups listed here: the one whose option is merged into this section first, then groups without a section of their own. */
  readonly groups: readonly ConfigGroup[];
  /** Fields directly under the section that the filter keeps. */
  readonly fields: readonly ConfigField[];
}
