import { jsonEquals } from "../json/jsonEquals.js";
import { DEFAULTS_KEY } from "../references/defaultsList.js";
import type { FileEntry } from "./FileEntry.js";
import type { UnsavableChange } from "./UnsavableChange.js";

/**
 * Differences between the keys a draft holds and the keys its edits would save: a comment changed on a key that
 * stays, which no edit writes, and a defaults list the reference edits do not rebuild as drafted.
 *
 * @param predicted - Keys after the draft's edits, from `applyFileEdits`.
 * @param edited - Keys as drafted.
 * @returns The differences, in the order of the drafted keys.
 */
export function unsavableChangesOf(predicted: readonly FileEntry[], edited: readonly FileEntry[]): readonly UnsavableChange[] {
  const changes: UnsavableChange[] = [];
  if (!isSameDefaults(defaultsOf(predicted), defaultsOf(edited))) {
    changes.push({ key: [DEFAULTS_KEY], reason: "references" });
  }
  compareComments(
    predicted.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY),
    edited.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY),
    [],
    changes,
  );
  return changes;
}

function compareComments(
  predicted: readonly FileEntry[],
  edited: readonly FileEntry[],
  prefix: readonly string[],
  changes: UnsavableChange[],
): void {
  const predictedByKey: ReadonlyMap<string, FileEntry> = new Map(predicted.map((entry: FileEntry) => [entry.key, entry]));
  for (const entry of edited) {
    const key: readonly string[] = [...prefix, entry.key];
    const after: FileEntry | undefined = predictedByKey.get(entry.key);
    if (after === undefined) {
      continue;
    }
    if (after.comment !== entry.comment) {
      changes.push({ key, reason: "comment" });
    }
    if (after.kind === "mapping" && entry.kind === "mapping") {
      compareComments(after.entries, entry.entries, key, changes);
    }
  }
}

function isSameDefaults(left: FileEntry | undefined, right: FileEntry | undefined): boolean {
  if (left === undefined || right === undefined) {
    return left === right;
  }
  return left.kind === "value" && right.kind === "value" ? jsonEquals(left.value, right.value) : left.kind === right.kind;
}

function defaultsOf(entries: readonly FileEntry[]): FileEntry | undefined {
  return entries.find((entry: FileEntry) => entry.key === DEFAULTS_KEY);
}
