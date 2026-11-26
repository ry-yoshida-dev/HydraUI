/**
 * YAML file of the config directory.
 */
export interface ConfigFile {
  /** Path relative to the config directory with `/` separators, such as `detector/yolo.yaml`. */
  readonly path: string;
  /** Whether the composition loads the file. */
  readonly isInUse: boolean;
}
