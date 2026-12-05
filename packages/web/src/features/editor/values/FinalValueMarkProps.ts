import type { FileValueEntry, FinalValue } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link FinalValueMark}.
 */
export interface FinalValueMarkProps {
  /** What became of the key's value once the config was composed. */
  readonly finalValue: FinalValue;
  /** The key, with the value the file writes. */
  readonly entry: FileValueEntry;
  /** Open another file, such as the one that overrode the value; without it, file names are not links. */
  readonly onOpenFile: ((path: string) => void) | undefined;
  readonly labels: ExplorerLabels;
}
