import { jsonEquals } from "../json/jsonEquals.js";
import { FileDefaultsList } from "../references/FileDefaultsList.js";
import { withoutDefaults } from "../references/fileDefaults.js";
import { referenceEdits } from "../references/referenceEdits.js";
import type { FileEdit, KeyPlacement } from "./FileEdit.js";
import type { FileEntry } from "../content/FileEntry.js";
import type { FileValueEntry } from "../content/FileValueEntry.js";
import { keptKeys } from "./keptKeys.js";

/**
 * Edits that turn the keys of a file as saved into the keys as edited, in the order the server makes them. The
 * defaults list is saved reference by reference, keeping its comments, instead of as one value, and its edits come
 * first. In each mapping, removals come first, then the changes of the keys that stay, then the added keys, each with
 * its comments before the next key that stays, so that it lands where it is drafted. A key that does not stay, as one
 * removed and added back, is removed and added again.
 *
 * @param saved - Keys at the top of the file as saved.
 * @param edited - Keys at the top of the file as edited.
 * @returns The edits; none if the keys are the same.
 */
export function fileEditsBetween(saved: readonly FileEntry[], edited: readonly FileEntry[]): readonly FileEdit[] {
  const savedDefaults: FileDefaultsList = FileDefaultsList.of(saved);
  const editedDefaults: FileDefaultsList = FileDefaultsList.of(edited);
  return [
    ...referenceEdits(savedDefaults.items, editedDefaults.items, editedDefaults.itemComments),
    ...differences(withoutDefaults(saved), withoutDefaults(edited), []),
  ];
}

function differences(saved: readonly FileEntry[], edited: readonly FileEntry[], prefix: readonly string[]): FileEdit[] {
  const savedByKey: ReadonlyMap<string, FileEntry> = new Map(saved.map((entry: FileEntry) => [entry.key, entry]));
  const kept: ReadonlySet<string> = keptKeys(saved, edited);
  const removals: FileEdit[] = [];
  const changes: FileEdit[] = [];
  for (const after of edited) {
    const before: FileEntry | undefined = savedByKey.get(after.key);
    if (before !== undefined && kept.has(after.key)) {
      changes.push(...changesOf(before, after, [...prefix, after.key]));
    }
  }
  for (const before of saved) {
    if (!kept.has(before.key)) {
      removals.push({ op: "remove", key: [...prefix, before.key] });
    }
  }
  // Added keys go in the order drafted, each before the next key that stays, so that they land where they are drafted.
  const nextKept: (string | undefined)[] = [];
  for (let index: number = edited.length - 1, next: string | undefined; index >= 0; index--) {
    nextKept[index] = next;
    const entry: FileEntry | undefined = edited[index];
    next = entry !== undefined && kept.has(entry.key) ? entry.key : next;
  }
  const additionsOfNewKeys: FileEdit[] = edited.flatMap((after: FileEntry, index: number) =>
    kept.has(after.key) ? [] : additions(after, [...prefix, after.key], nextKept[index]),
  );
  return [...removals, ...changes, ...additionsOfNewKeys];
}

/** Edits of a key that stays, which {@link keptKeys} found of the same kind on both sides. */
function changesOf(before: FileEntry, after: FileEntry, key: readonly string[]): FileEdit[] {
  switch (after.kind) {
    case "mapping":
      return before.kind === "mapping" ? differences(before.entries, after.entries, key) : [];
    case "value":
      return before.kind === "value" && !sameValue(before, after) ? [{ op: "set", key, type: after.type, value: after.value }] : [];
    default: {
      const unreachable: never = after;
      throw new TypeError(`Unknown entry: ${JSON.stringify(unreachable)}`);
    }
  }
}

function sameValue(saved: FileValueEntry, edited: FileValueEntry): boolean {
  return saved.type === edited.type && jsonEquals(saved.value, edited.value);
}

function additions(entry: FileEntry, key: readonly string[], before: string | undefined): FileEdit[] {
  const placement: KeyPlacement = placementOf(entry, before);
  switch (entry.kind) {
    case "mapping":
      return [
        { op: "add", key, type: "mapping", ...placement },
        ...entry.entries.flatMap((child: FileEntry) => additions(child, [...key, child.key], undefined)),
      ];
    case "value":
      return [{ op: "add", key, type: entry.type, value: entry.value, ...placement }];
    default: {
      const unreachable: never = entry;
      throw new TypeError(`Unknown entry: ${JSON.stringify(unreachable)}`);
    }
  }
}

function placementOf(entry: FileEntry, before: string | undefined): KeyPlacement {
  const spacing: number | undefined = entry.layout?.commentSpacing;
  const comments: readonly string[] = entry.layout?.leadingComments ?? [];
  return {
    ...(before === undefined ? {} : { before }),
    ...(entry.comment === null ? {} : { comment: entry.comment }),
    ...(entry.comment === null || spacing === undefined ? {} : { commentSpacing: spacing }),
    ...(comments.length === 0 ? {} : { leadingComments: comments }),
  };
}
