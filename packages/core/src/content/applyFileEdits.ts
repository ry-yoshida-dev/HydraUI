import type { JsonValue } from "../json/JsonValue.js";
import { afterReferenceEdit, DEFAULTS_KEY } from "../references/defaultsList.js";
import type { ReferenceEdit } from "../references/ReferenceEdit.js";
import { addingEntry, removingEntry, replacingEntry } from "./entryPaths.js";
import type { FileEdit } from "./FileEdit.js";
import type { FileEntry } from "./FileEntry.js";
import { defaultsItemsOf, isEmptyDefaults } from "./referencesOf.js";

/**
 * Keys of a file as the server leaves them after edits, as far as the keys tell: a set value keeps its key's place and
 * comment, an added key goes before the sibling it names or at the end with the comment it carries, and a reference
 * edit changes the entry of its identity. Edits that do not fit the keys are skipped, as the server would refuse them.
 *
 * @param entries - Keys at the top of the file as saved.
 * @param edits - Edits, made in order.
 * @returns The keys after the edits.
 */
export function applyFileEdits(entries: readonly FileEntry[], edits: readonly FileEdit[]): readonly FileEntry[] {
  return edits.reduce((current: readonly FileEntry[], edit: FileEdit) => applyFileEdit(current, edit), entries);
}

function applyFileEdit(entries: readonly FileEntry[], edit: FileEdit): readonly FileEntry[] {
  switch (edit.op) {
    case "set":
      return replacingEntry(entries, edit.key, (entry: FileEntry) =>
        entry.kind === "value" ? { ...entry, type: edit.type, value: edit.value } : entry,
      );
    case "add": {
      const key: string | undefined = edit.key.at(-1);
      if (key === undefined) {
        return entries;
      }
      const comment: string | null = edit.comment ?? null;
      const added: FileEntry =
        edit.type === "mapping"
          ? { kind: "mapping", key, comment, entries: [] }
          : { kind: "value", key, type: edit.type, value: edit.value, comment };
      return addingEntry(entries, edit.key.slice(0, -1), added, edit.before);
    }
    case "remove":
      return removingEntry(entries, edit.key);
    case "choose":
    case "include":
    case "exclude":
      return applyReferenceEdit(entries, edit);
    default: {
      const unreachable: never = edit;
      throw new TypeError(`Unknown edit: ${JSON.stringify(unreachable)}`);
    }
  }
}

function applyReferenceEdit(entries: readonly FileEntry[], edit: ReferenceEdit): readonly FileEntry[] {
  const defaults: FileEntry | undefined = entries.find((entry: FileEntry) => entry.key === DEFAULTS_KEY);
  const hasDefaults: boolean = defaults !== undefined;
  const items: readonly JsonValue[] | undefined = defaultsItemsOf(entries);
  // An empty `defaults:` is started like a missing list, in its place.
  if (hasDefaults && items === undefined && !isEmptyDefaults(defaults)) {
    return entries;
  }
  const after: readonly JsonValue[] | undefined = afterReferenceEdit(items, edit);
  if (after === undefined) {
    return entries;
  }
  if (!hasDefaults) {
    return [{ kind: "value", key: DEFAULTS_KEY, type: "other", value: after, comment: null }, ...entries];
  }
  return replacingEntry(entries, [DEFAULTS_KEY], (entry: FileEntry) =>
    entry.kind === "value" ? { ...entry, type: "other", value: after } : entry,
  );
}
