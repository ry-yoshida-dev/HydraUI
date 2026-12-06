import type { ConfigFileContent } from "@hydra-ui/core";

/**
 * How a read of a file ended: with its content, or with what it threw.
 */
export type FileReadOutcome =
  { readonly kind: "read"; readonly content: ConfigFileContent } | { readonly kind: "failed"; readonly error: unknown };
