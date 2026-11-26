/**
 * Config the composition loads, with the configs its defaults list loads in turn.
 */
export interface ConfigSource {
  /** Config path without extension, such as `detector/backbone/cspdarknet`. */
  readonly configPath: string;
  /** YAML file relative to the config directory; `null` for a config found elsewhere, such as a structured config. */
  readonly file: string | null;
  /** Group the config is an option of, such as `detector/backbone`; `null` at the top of the config directory. */
  readonly group: string | null;
  /** Dotted config path the content is merged at; empty for the root. */
  readonly package: string;
  /** Configs its defaults list loads, in Hydra's order. */
  readonly children: readonly ConfigSource[];
}
