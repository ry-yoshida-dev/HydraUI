import type { ReactElement } from "react";

import type { ConnectionDotProps } from "./ConnectionDotProps.js";

/**
 * Dot telling whether the config server is connected, named for screen readers and in its tooltip.
 *
 * @returns The dot.
 */
export function ConnectionDot({ connection, labels }: ConnectionDotProps): ReactElement {
  const text: string =
    connection.kind === "open" ? labels.connected : connection.kind === "connecting" ? labels.connecting : labels.disconnected;
  return <span className="hui-connection-dot" data-state={connection.kind} role="img" aria-label={text} data-tooltip={text} />;
}
