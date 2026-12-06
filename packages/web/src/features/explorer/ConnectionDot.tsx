import type { ReactElement } from "react";

import { connectionTextOf } from "@/domain/connection/connectionTextOf.js";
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
  const text: string = connectionTextOf(connection, labels);
  return <span className="hui-connection-dot" data-state={connection.kind} role="img" aria-label={text} data-tooltip={text} />;
}
