import type { ConfigFileContent } from "@hydra-ui/core";

/**
 * What became of a file shown, after another client or another program changed it.
 */
export type OutsideChange =
  /** The file now holds other content. */
  | { readonly kind: "changed"; readonly content: ConfigFileContent }
  /** The file can no longer be read, as after it was removed or moved. */
  | { readonly kind: "removed" };
