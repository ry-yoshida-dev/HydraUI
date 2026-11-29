/**
 * Folder of the config directory a file can refer to: a group whose options are the YAML files in it.
 */
export interface ReferenceFolder {
  /** Folder name, which is also the key the referenced config is placed at. */
  readonly name: string;
  /** Path relative to the config directory. */
  readonly path: string;
  /** File names in the folder without `.yaml`, sorted. */
  readonly options: readonly string[];
  /** Whether the file already has a key or a reference of this name, so it cannot refer to the folder again. */
  readonly isTaken: boolean;
}
