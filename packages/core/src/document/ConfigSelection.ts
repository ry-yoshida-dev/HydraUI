import type { JsonValue } from "../json/JsonValue.js";

/**
 * Edits applied on top of the primary config, the way a command line would.
 */
export interface ConfigSelection {
  /** Option chosen per group path; `null` removes the group. Groups left out keep their default. */
  readonly groups: Readonly<Record<string, string | null>>;
  /** Value set per dotted config path. */
  readonly values: Readonly<Record<string, JsonValue>>;
}

/**
 * Selection keeping every default.
 */
export const EMPTY_SELECTION: ConfigSelection = { groups: {}, values: {} };
