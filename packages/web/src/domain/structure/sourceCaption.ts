import type { SourceLabel } from "@hydra-ui/core";

/**
 * Directory line of a loaded config's box, written as Hydra's `group@package` when the content goes somewhere the
 * directory does not say, with `_global_` for the top of the config.
 *
 * @param label - Name of the loaded config.
 * @returns The caption; empty for a config at the top of the config directory.
 */
export function sourceCaption(label: SourceLabel): string {
  if (label.placement === undefined) {
    return label.folder;
  }
  return `${label.folder.replace(/\/$/, "")}@${label.placement === "" ? "_global_" : label.placement}`;
}
