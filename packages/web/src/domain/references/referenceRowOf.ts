import { optionFileNameOf, type ConfigReference } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ReferenceRow } from "./ReferenceRow.js";

/**
 * What the row of a reference shows: the file it selects, offered among the files of its folder, the chosen one even
 * where the folder lacks it so that the select shows what the defaults list says; a reference selecting several files
 * shows them all, fixed, saying why.
 *
 * @param reference - The reference.
 * @param options - Options of the reference's folder.
 * @param labels - Text of the part.
 * @returns What the row shows.
 */
export function referenceRowOf(reference: ConfigReference, options: readonly string[], labels: ExplorerLabels): ReferenceRow {
  if (!reference.isChoosable) {
    const names: readonly string[] = reference.options.map((option: string) => optionFileNameOf(option));
    return { files: names.join(", "), choices: [], fixedReason: labels.severalOptions(names) };
  }
  return {
    files: optionFileNameOf(reference.option),
    choices: options.includes(reference.option) ? options : [reference.option, ...options],
    fixedReason: undefined,
  };
}
