/**
 * How a loaded config is named for display.
 */
export interface SourceLabel {
  /** File name, such as `cspdarknet.yaml`, or the config name for a config that is not a file. */
  readonly name: string;
  /** Last directory of the group with a trailing `/`, such as `backbone/`; empty at the top of the config directory. */
  readonly folder: string;
  /**
   * Package the content is merged at when it is not the one the group's directory implies, such as `output` for a
   * `sink` option placed there, or the empty string for the root; undefined when the directory implies it.
   */
  readonly placement: string | undefined;
}
