import type { ConfigDependency } from "./ConfigDependency.js";
import type { ConfigFile } from "./ConfigFile.js";
import type { ConfigGroup } from "./ConfigGroup.js";
import type { ConfigSection } from "./ConfigSection.js";
import type { ConfigSelection } from "./ConfigSelection.js";
import type { ConfigSource } from "./ConfigSource.js";

/**
 * Config composed by the server from a selection.
 */
export interface ConfigDocument {
  /** Edits that took effect; edits matching the defaults or no longer applicable are left out. */
  readonly selection: ConfigSelection;
  /** Every top-level group and the nested groups in use. */
  readonly groups: readonly ConfigGroup[];
  readonly root: ConfigSection;
  /** Command line overrides reproducing the config. */
  readonly overrides: readonly string[];
  /** Group paths whose edits were dropped because the group is not in use. */
  readonly droppedGroups: readonly string[];
  /** Value paths whose edits were dropped because the key does not exist. */
  readonly droppedValues: readonly string[];
  /** The primary config, with every config loaded through a defaults list nested under the config listing it. */
  readonly sources: ConfigSource;
  /** Every YAML file of the config directory, sorted by path. */
  readonly files: readonly ConfigFile[];
  /** Interpolations through which one loaded config reads a value another loaded config wrote. */
  readonly dependencies: readonly ConfigDependency[];
}
