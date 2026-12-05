import { optionFilePathOf, type ConfigReference } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ReferenceOpening } from "./ReferenceOpening.js";

/**
 * How the file a reference names opens from its row, or why it cannot: a reference selecting several files has no one
 * file to open, a part without a way to open files opens none, and a file missing from its folder cannot be opened.
 *
 * @param reference - The reference.
 * @param folderPath - Folder of its options, relative to the config directory.
 * @param filePaths - Every file of the config directory.
 * @param onOpenFile - Opens a file; undefined where files cannot be opened.
 * @param labels - Text of the reasons.
 * @returns The opening.
 */
export function referenceOpeningOf(
  reference: ConfigReference,
  folderPath: string,
  filePaths: ReadonlySet<string>,
  onOpenFile: ((path: string) => void) | undefined,
  labels: ExplorerLabels,
): ReferenceOpening {
  if (!reference.isChoosable) {
    return { kind: "unavailable", reason: labels.severalOptions(reference.options) };
  }
  const path: string = optionFilePathOf(folderPath, reference.option);
  if (onOpenFile === undefined) {
    return { kind: "unavailable", reason: labels.cannotOpenHere };
  }
  if (!filePaths.has(path)) {
    return { kind: "unavailable", reason: labels.referenceFileMissing(path) };
  }
  return { kind: "available", open: () => onOpenFile(path) };
}
