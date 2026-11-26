import type { ReactElement } from "react";

import { Icon } from "../icons/Icon.js";
import type { ConnectionIndicatorProps } from "./ConnectionIndicatorProps.js";

/**
 * Plug glyph colored by whether the config server is reachable, with the state as text.
 *
 * @returns The indicator, announced politely when it changes.
 */
export function ConnectionIndicator({ connection, labels }: ConnectionIndicatorProps): ReactElement {
  const text: string = ((): string => {
    switch (connection.kind) {
      case "connecting":
        return labels.connecting;
      case "open":
        return labels.connected;
      case "closed":
        return labels.disconnected(Math.ceil(connection.retryInMilliseconds / 1000));
      default: {
        const unreachable: never = connection;
        throw new TypeError(`Unknown connection state: ${JSON.stringify(unreachable)}`);
      }
    }
  })();
  return (
    <span
      className="hui-connection"
      data-state={connection.kind}
      role="status"
      data-tooltip={connection.kind === "closed" ? connection.reason : text}
    >
      <Icon name="connection" />
      <span className="hui-connection-text">{text}</span>
    </span>
  );
}
