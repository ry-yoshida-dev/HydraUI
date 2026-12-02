import type { DocPlacement } from "@hydra-ui/web";

/**
 * Props of {@link App}.
 */
export interface AppProps {
  /** Address of the config server, with its access token. */
  readonly serverUrl: string;
  /** Where explanations open; undefined for the explorer's default. */
  readonly docPlacement: DocPlacement | undefined;
}
