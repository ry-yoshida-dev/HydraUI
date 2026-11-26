/**
 * Thrown when edits of a config file were not saved: the server refused them, the file changed since it was read, or
 * the connection was lost.
 */
export class FileEditError extends Error {
  override readonly name: string = "FileEditError";
}
