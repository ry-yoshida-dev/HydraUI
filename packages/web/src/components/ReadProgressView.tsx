import type { ReactNode } from "react";

import type { ReadProgressViewProps } from "./ReadProgressViewProps.js";

/**
 * Something read from the config server once it is read; until then a line saying it is being read, or, red, why it
 * could not be.
 *
 * @returns What was read, or the line.
 */
export function ReadProgressView<T>({ progress, loadingText, failedText, className, children }: ReadProgressViewProps<T>): ReactNode {
  switch (progress.kind) {
    case "idle":
    case "loading":
      return (
        <p className={className} role="status">
          {loadingText}
        </p>
      );
    case "failed":
      return (
        <p className={className} data-tone="danger" role="alert">
          {failedText(progress.message)}
        </p>
      );
    case "loaded":
      return children(progress.value);
    default: {
      const unreachable: never = progress;
      throw new TypeError(`Unknown read progress: ${JSON.stringify(unreachable)}`);
    }
  }
}
