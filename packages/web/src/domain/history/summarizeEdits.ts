import { referencesOf, type ConfigReference, type FileEdit, type FileEntry, type JsonValue } from "@hydra-ui/core";

import type { EditSummary } from "./EditSummary.js";

/**
 * Name the change a save made.
 *
 * @param before - Keys of the file before the save.
 * @param after - Keys of the file after it, which name the references it included.
 * @param edits - Edits the save sent; at least one.
 * @returns The summary.
 * @throws {@link RangeError} If no edits are given.
 */
export function summarizeEdits(before: readonly FileEntry[], after: readonly FileEntry[], edits: readonly FileEdit[]): EditSummary {
  const [first, ...rest] = edits;
  if (first === undefined) {
    throw new RangeError("A save makes at least one edit");
  }
  if (edits.every((edit: FileEdit) => edit.op === "remove" || edit.op === "exclude")) {
    return { kind: "removed", keys: edits.map((edit: FileEdit) => removedName(before, edit)) };
  }
  // Adding a mapping sends the mapping and then each key inside it.
  if (first.op === "add" && rest.every((edit: FileEdit) => edit.op === "add" && isInside(first.key, edit.key))) {
    return { kind: "added", key: first.key.join(".") };
  }
  if (rest.length > 0) {
    return { kind: "several", count: edits.length };
  }
  switch (first.op) {
    case "set":
      return { kind: "value", key: first.key.join("."), before: valueAt(before, first.key), after: first.value };
    case "choose": {
      const reference: ConfigReference | undefined = referenceOf(before, first.group);
      return {
        kind: "option",
        name: reference?.name ?? first.group,
        before: reference?.isChoosable === true ? reference.option : undefined,
        after: first.option,
      };
    }
    case "include":
      // References are named by the key their config is placed at, as when they are chosen or removed.
      return { kind: "added", key: referenceOf(after, first.group)?.name ?? first.group };
    case "add":
    case "remove":
    case "exclude":
      throw new RangeError(`Edit ${first.op} was summarized above`);
    default: {
      const unreachable: never = first;
      throw new TypeError(`Unknown edit: ${JSON.stringify(unreachable)}`);
    }
  }
}

function removedName(before: readonly FileEntry[], edit: FileEdit): string {
  if (edit.op === "exclude") {
    return referenceOf(before, edit.group)?.name ?? edit.group;
  }
  if (edit.op === "remove") {
    return edit.key.join(".");
  }
  throw new RangeError(`Edit ${edit.op} removes nothing`);
}

// Reference edits name a reference by its identity, its key without an `optional` or `override` keyword.
function referenceOf(entries: readonly FileEntry[], identity: string): ConfigReference | undefined {
  return referencesOf(entries).find((reference: ConfigReference) => reference.identity === identity);
}

function isInside(parent: readonly string[], key: readonly string[]): boolean {
  return key.length > parent.length && parent.every((part: string, index: number) => key[index] === part);
}

function valueAt(entries: readonly FileEntry[], key: readonly string[]): JsonValue | undefined {
  const [first, ...rest] = key;
  const entry: FileEntry | undefined = entries.find((candidate: FileEntry) => candidate.key === first);
  if (entry === undefined) {
    return undefined;
  }
  if (rest.length === 0) {
    return entry.kind === "value" ? entry.value : undefined;
  }
  return entry.kind === "mapping" ? valueAt(entry.entries, rest) : undefined;
}
