import type { ConfigFileContent } from "@hydra-ui/core";

/**
 * Progress of reading a config file's content.
 */
export type ConfigFileState =
  | { readonly kind: "idle" }
  | { readonly kind: "loading" }
  | { readonly kind: "loaded"; readonly content: ConfigFileContent }
  | { readonly kind: "failed"; readonly message: string };
