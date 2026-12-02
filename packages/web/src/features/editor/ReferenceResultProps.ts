import type { ConfigSession, FileEntry, ReferenceDestination } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ReferenceResult}.
 */
export interface ReferenceResultProps {
  readonly session: ConfigSession;
  /** File the new reference names, relative to the config directory. */
  readonly path: string;
  readonly destination: ReferenceDestination;
  /** Keys of the file listing the reference, as edited. */
  readonly fileEntries: readonly FileEntry[];
  /** Keys the file's references already place their configs at. */
  readonly referencedKeys: readonly string[];
  /** Dotted path the file listing the reference is merged at; undefined when the config does not load it. */
  readonly filePackage: string | undefined;
  /** Keys at the top of the config as composed. */
  readonly topKeys: ReadonlySet<string>;
  readonly labels: ExplorerLabels;
}
