import type { ConnectionState } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { connectionTextOf } from "./connectionTextOf.js";

/**
 * What a part waiting for the first config says: what the connection is doing, or, once it is open, that the config
 * is on its way.
 *
 * @param connection - The connection.
 * @param labels - Text of the part.
 * @returns The text.
 */
export function waitingTextOf(connection: ConnectionState, labels: ExplorerLabels): string {
  return connection.kind === "open" ? labels.waitingForServer : connectionTextOf(connection, labels);
}
