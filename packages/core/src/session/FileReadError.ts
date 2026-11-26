/**
 * Thrown when the text of a config file could not be read: the server refused or failed, or the connection was lost.
 */
export class FileReadError extends Error {
  override readonly name: string = "FileReadError";
}
