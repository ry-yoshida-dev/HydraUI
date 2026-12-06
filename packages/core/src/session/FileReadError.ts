/**
 * Why a config file could not be read: `refused` when the server answered that it cannot serve the read (the file is
 * gone or unreadable, or the path is not one it serves), `lost` when the request could not be sent, or the connection
 * was lost or the session closed before the server answered.
 */
export type FileReadFailure = "refused" | "lost";

/**
 * Thrown when the text of a config file could not be read: the server refused or failed, or the connection was lost.
 */
export class FileReadError extends Error {
  override readonly name: string = "FileReadError";

  /**
   * @param message - What went wrong.
   * @param reason - Whether the server refused the read or no answer came.
   */
  constructor(
    message: string,
    readonly reason: FileReadFailure,
  ) {
    super(message);
  }
}
