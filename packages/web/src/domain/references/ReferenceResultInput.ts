import type { FileEntry, ReferenceDestination } from "@hydra-ui/core";

/**
 * What the config a new reference would give is worked out from.
 */
export interface ReferenceResultInput {
  readonly destination: ReferenceDestination;
  /** Keys of the file the reference names. */
  readonly incoming: readonly FileEntry[];
  /** Keys of the file listing the reference, as edited. */
  readonly fileEntries: readonly FileEntry[];
  /** Keys the file's references already place their configs at, shown before the file's own keys. */
  readonly referencedKeys: readonly string[];
  /**
   * Dotted path the file listing the reference is merged at, empty for the top of the config; undefined when the
   * config as composed does not load the file, so its place is unknown.
   */
  readonly filePackage: string | undefined;
  /** Keys at the top of the config as composed. */
  readonly topKeys: ReadonlySet<string>;
}
