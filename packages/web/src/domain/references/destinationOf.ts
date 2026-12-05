import type { ReferenceDestination } from "@hydra-ui/core";

/**
 * Where a new reference writes its config, as chosen in the form adding it: under a key, into this file, or at the top
 * of the whole config.
 */
export type DestinationKind = ReferenceDestination["kind"];

/** Every place a new reference can write its config, in the order the form offers them. */
export const DESTINATION_KINDS: readonly DestinationKind[] = ["key", "here", "global"];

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
