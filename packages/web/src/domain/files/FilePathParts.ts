/**
 * A file path split at its last slash.
 */
export interface FilePathParts {
  /** Folder with its trailing slash; empty for a file at the top of the config directory. */
  readonly folder: string;
  readonly name: string;
}
