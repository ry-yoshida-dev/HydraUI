import type { ReferenceDestination } from "@hydra-ui/core";

import type { DestinationKind } from "./DestinationKind.js";

/**
 * The destination of a new reference from the choice made and the key typed, which only a destination under a key
 * takes.
 *
 * @param kind - The place chosen.
 * @param key - The key typed.
 * @returns The destination.
 */
export function destinationOf(kind: DestinationKind, key: string): ReferenceDestination {
  switch (kind) {
    case "key":
      return { kind: "key", key };
    case "here":
    case "global":
      return { kind };
    default: {
      const unreachable: never = kind;
      throw new TypeError(`Unknown destination: ${String(unreachable)}`);
    }
  }
}
