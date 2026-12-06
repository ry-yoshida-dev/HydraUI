import type { JsonValue } from "../json/JsonValue.js";
import { afterReferenceEdit } from "../references/defaultsList.js";
import { FileDefaultsList } from "../references/FileDefaultsList.js";
import { withDefaultsItems } from "../references/fileDefaults.js";
import type { ReferenceEdit } from "../references/ReferenceEdit.js";
import { addingEntry, removingEntry, replacingEntry } from "../content/entryPaths.js";
import type { FileEdit } from "./FileEdit.js";
import type { FileEntry } from "../content/FileEntry.js";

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
  const defaults: FileDefaultsList = FileDefaultsList.of(entries);
  const state: FileDefaultsList["state"] = defaults.state;
  let items: readonly JsonValue[] | undefined;
  switch (state) {
    case "list":
      items = defaults.items;
      break;
    case "absent":
    case "empty":
      // An empty `defaults:` is started like a missing list, in its place.
      items = undefined;
      break;
    case "other":
      return entries;
    default: {
      const unreachable: never = state;
      throw new TypeError(`Unknown defaults list state: ${JSON.stringify(unreachable)}`);
    }
  }
  const after: readonly JsonValue[] | undefined = afterReferenceEdit(items, edit);
  return after === undefined ? entries : withDefaultsItems(entries, after);
}
