import type { ConnectionState } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * What the connection to the config server is doing, in words.
 *
 * @param connection - The connection.
 * @param labels - Text of the part.
 * @returns The text.
 */
export function connectionTextOf(connection: ConnectionState, labels: ExplorerLabels): string {
  switch (connection.kind) {
    case "open":
      return labels.connected;
    case "connecting":
      return labels.connecting;
    case "closed":
      return labels.disconnected;
    case "disconnected":
      return labels.connectionClosed;
    default: {
      const unreachable: never = connection;
      throw new TypeError(`Unknown connection state: ${JSON.stringify(unreachable)}`);
    }
  }
}
