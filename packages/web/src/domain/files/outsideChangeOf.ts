import { FileReadError } from "@hydra-ui/core";

import type { FileReadOutcome } from "./FileReadOutcome.js";
import type { OutsideChange } from "./OutsideChange.js";

/**
 * What became of a file shown, told by reading it again. Only a read the server refused tells that the file is gone; a
 * read that got no answer, as when the connection was lost, tells nothing, since the file is read again once the
 * connection is back.
 *
 * @param revision - Revision of the content shown.
 * @param outcome - How reading the file again ended.
 * @returns The change, or undefined while the content shown is the latest or nothing is known.
 */
export function outsideChangeOf(revision: string, outcome: FileReadOutcome): OutsideChange | undefined {
  switch (outcome.kind) {
    case "read":
      return outcome.content.revision === revision ? undefined : { kind: "changed", content: outcome.content };
    case "failed":
      return outcome.error instanceof FileReadError && outcome.error.reason === "refused" ? { kind: "removed" } : undefined;
    default: {
      const unreachable: never = outcome;
      throw new TypeError(`Unknown read outcome: ${JSON.stringify(unreachable)}`);
    }
  }
}
