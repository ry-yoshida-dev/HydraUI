/**
 * YAML file of the config directory read as an option of the group its folder is.
 */
export interface OptionFile {
  /** Folder path relative to the config directory; empty for the directory itself. */
  readonly folder: string;
  /** File name without `.yaml`. */
  readonly option: string;
}
