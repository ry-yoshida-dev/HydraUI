import type { ReferenceDestination } from "@hydra-ui/core";

/**
 * Where a new reference writes its config, as chosen in the form adding it: under a key, into this file, or at the top
 * of the whole config.
 */
export type DestinationKind = ReferenceDestination["kind"];

/** Every place a new reference can write its config, in the order the form offers them. */
export const DESTINATION_KINDS: readonly DestinationKind[] = ["key", "here", "global"];
