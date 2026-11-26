/**
 * Config group of the config directory and the option the config composes with.
 */
export interface ConfigGroup {
  /** Group path, such as `model/backbone`. */
  readonly path: string;
  readonly options: readonly string[];
  /** Option in the composed config; `null` when the group is not used. */
  readonly selected: string | null;
  /** Option chosen by the defaults list alone. */
  readonly defaultSelected: string | null;
}
