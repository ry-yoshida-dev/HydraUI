import type { ConnectionState } from "@hydra-ui/core";
import type { ReactElement } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ConnectionDotProps } from "./ConnectionDotProps.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Dot telling whether the config server is connected, named for screen readers and in its tooltip.
 *
 * @returns The dot.
 */
export function ConnectionDot({ connection }: ConnectionDotProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const text: string = connectionText(connection, labels);
  return <span className="hui-connection-dot" data-state={connection.kind} role="img" aria-label={text} data-tooltip={text} />;
}

function connectionText(connection: ConnectionState, labels: ExplorerLabels): string {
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
