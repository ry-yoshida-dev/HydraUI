import { jsonEquals } from "../json/jsonEquals.js";
import { DEFAULTS_KEY } from "../references/defaultsList.js";
import { FileDefaultsList } from "../references/FileDefaultsList.js";
import { withoutDefaults } from "../references/fileDefaults.js";
import type { FileEntry } from "../content/FileEntry.js";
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
  if (!isSameDefaults(FileDefaultsList.of(predicted).entry, FileDefaultsList.of(edited).entry)) {
    changes.push({ key: [DEFAULTS_KEY], reason: "references" });
  }
  compareComments(withoutDefaults(predicted), withoutDefaults(edited), [], changes);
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
    switch (entry.kind) {
      case "mapping":
        if (after.kind === "mapping") {
          compareComments(after.entries, entry.entries, key, changes);
        }
        break;
      case "value":
        break;
      default: {
        const unreachable: never = entry;
        throw new TypeError(`Unknown entry: ${JSON.stringify(unreachable)}`);
      }
    }
  }
}

function isSameDefaults(left: FileEntry | undefined, right: FileEntry | undefined): boolean {
  if (left === undefined || right === undefined) {
    return left === right;
  }
  switch (left.kind) {
    case "value":
      return right.kind === "value" && jsonEquals(left.value, right.value);
    case "mapping":
      return right.kind === "mapping";
    default: {
      const unreachable: never = left;
      throw new TypeError(`Unknown entry: ${JSON.stringify(unreachable)}`);
    }
  }
}
