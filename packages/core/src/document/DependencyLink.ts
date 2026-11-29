import type { ConfigDependency } from "./ConfigDependency.js";

/**
 * Every dependency of one loaded config on another, drawn as one link between them.
 */
export interface DependencyLink {
  /** Config holding the interpolations. */
  readonly configPath: string;
  /** Config that wrote the values read. */
  readonly targetConfigPath: string;
  /** The interpolations, in document order. */
  readonly dependencies: readonly ConfigDependency[];
}
