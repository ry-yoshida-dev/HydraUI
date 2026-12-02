/**
 * Folder of the config directory a file can refer to: a group whose options are the YAML files in it.
 */
export interface ReferenceFolder {
  /** Folder name: the group a reference names, and the key its config goes under unless another is given. */
  readonly name: string;
  /** Path relative to the config directory. */
  readonly path: string;
  /** File names in the folder without `.yaml`, sorted. */
  readonly options: readonly string[];
}
