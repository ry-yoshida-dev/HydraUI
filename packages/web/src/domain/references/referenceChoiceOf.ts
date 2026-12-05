import { checkReferenceKey, type ReferenceFolder, type ReferenceKeyProblem } from "@hydra-ui/core";

import { destinationOf } from "./destinationOf.js";
import type { ReferenceChoice } from "./ReferenceChoice.js";
import type { ReferenceInput } from "./ReferenceInput.js";

/**
 * The reference the form adding one would add: the folder chosen, else the first; the file chosen while that folder
 * has it, else its first; and the key typed, else the folder's name, which must not repeat a name the file uses when
 * the config is written under it.
 *
 * @param folders - Folders a reference can be made to.
 * @param input - What was chosen and typed.
 * @param takenNames - Names the file already uses.
 * @returns The reference.
 */
export function referenceChoiceOf(
  folders: readonly ReferenceFolder[],
  input: ReferenceInput,
  takenNames: ReadonlySet<string>,
): ReferenceChoice {
  const folder: ReferenceFolder | undefined =
    folders.find((candidate: ReferenceFolder) => candidate.name === input.chosenFolder) ?? folders[0];
  const option: string | undefined =
    input.chosenOption !== undefined && folder?.options.includes(input.chosenOption) === true ? input.chosenOption : folder?.options[0];
  const key: string = input.typedKey ?? folder?.name ?? "";
  const keyProblem: ReferenceKeyProblem | undefined = input.destinationKind === "key" ? checkReferenceKey(key, takenNames) : undefined;
  return {
    folder,
    option,
    key,
    destination: destinationOf(input.destinationKind, key),
    keyProblem,
    canAdd: folder !== undefined && option !== undefined && keyProblem === undefined,
  };
}
