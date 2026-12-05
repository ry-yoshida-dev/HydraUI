/**
 * Latest breach of the config protocol on the current connection:
 *
 * - `unreadableMessage`: this session could not read a message from the server, which it then ignored.
 * - `unreadableRequest`: the server could not read a request of this session and could not tell which one, so the
 *   request gets no answer.
 */
export interface ProtocolProblem {
  readonly kind: "unreadableMessage" | "unreadableRequest";
  /** What went wrong, as the session or the server put it. */
  readonly message: string;
}
