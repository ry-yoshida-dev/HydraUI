import type { FileEdit } from "../content/FileEdit.js";
import type { FileEntry } from "../content/FileEntry.js";
import type { ConfigReference } from "./ConfigReference.js";
import { referencesOf } from "./referencesOf.js";

/**
 * Edits turning the references of a file as saved into the references as edited: references whose option changed are
 * chosen anew, references gone are excluded, and new references are included.
 *
 * @param saved - Keys at the top of the file as saved.
 * @param edited - Keys at the top of the file as edited.
 * @returns The edits, exclusions first.
 */
export function referenceEdits(saved: readonly FileEntry[], edited: readonly FileEntry[]): FileEdit[] {
  const before: readonly ConfigReference[] = referencesOf(saved);
  const after: ReadonlyMap<string, ConfigReference> = new Map(
    referencesOf(edited).map((reference: ConfigReference) => [reference.key, reference]),
  );
  const savedKeys: ReadonlySet<string> = new Set(before.map((reference: ConfigReference) => reference.key));
  const exclusions: FileEdit[] = [];
  const choices: FileEdit[] = [];
  for (const reference of before) {
    const changed: ConfigReference | undefined = after.get(reference.key);
    if (changed === undefined) {
      exclusions.push({ op: "exclude", group: reference.key });
    } else if (changed.option !== reference.option) {
      choices.push({ op: "choose", group: reference.key, option: changed.option });
    }
  }
  const inclusions: FileEdit[] = [...after.values()]
    .filter((reference: ConfigReference) => !savedKeys.has(reference.key))
    .map((reference: ConfigReference): FileEdit => ({ op: "include", group: reference.key, option: reference.option }));
  return [...exclusions, ...choices, ...inclusions];
}
