import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ReferenceChoice } from "./ReferenceChoice.js";

/**
 * Why the reference the form would add cannot be added: no folder to refer to, no file in the folder, or a key that
 * cannot be used.
 *
 * @param choice - The reference, from {@link referenceChoiceOf}.
 * @param labels - Text of the part.
 * @returns The reason, or undefined where it can be added.
 */
export function referenceAddReasonOf(choice: ReferenceChoice, labels: ExplorerLabels): string | undefined {
  if (choice.folder === undefined) {
    return labels.noReferenceFolders;
  }
  if (choice.option === undefined) {
    return labels.noReferenceFile;
  }
  return choice.keyProblem === undefined ? undefined : labels.referenceKeyProblems[choice.keyProblem];
}
