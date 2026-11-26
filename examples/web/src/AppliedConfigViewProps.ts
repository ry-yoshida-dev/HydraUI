import type { ConfigDocument } from "@hydra-ui/core";

/**
 * Props of {@link AppliedConfigView}.
 */
export interface AppliedConfigViewProps {
  /** Applied document; undefined until the server sends it. */
  readonly document: ConfigDocument | undefined;
  /** Command the application is started with, before the overrides. */
  readonly command: string;
}
