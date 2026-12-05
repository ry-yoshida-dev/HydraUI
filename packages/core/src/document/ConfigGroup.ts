/**
 * Config group of the config directory and the option the config composes with.
 */
export interface ConfigGroup {
  /**
   * Group key: the group path, such as `model/backbone`, or `group@package` for a group the defaults list places under
   * another package, such as `sink@output`.
   */
  readonly path: string;
  readonly options: readonly string[];
  /** Option in the composed config; `null` when the group is not used. */
  readonly selected: string | null;
}
