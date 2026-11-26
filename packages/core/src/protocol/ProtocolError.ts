/**
 * Thrown when a server message does not follow the config protocol.
 */
export class ProtocolError extends Error {
  override readonly name: string = "ProtocolError";
}
