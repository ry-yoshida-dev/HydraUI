import type { JsonValue } from "../json/JsonValue.js";
import { jsonEquals } from "../json/jsonEquals.js";
import type { EntryState } from "./EntryState.js";
import type { FileEdit } from "./FileEdit.js";
import type { FileEntry } from "./FileEntry.js";
import type { FileValueEntry } from "./FileValueEntry.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Unsaved changes to the keys of a YAML file: the keys as saved, the keys as edited, and the edits that turn one into
 * the other. Each change returns a new draft; the edits are worked out from the two sets of keys, so undoing a change
 * by hand leaves no edit behind.
 */
export class FileDraft {
  private cachedEdits: readonly FileEdit[] | undefined;

  /**
   * @param saved - Keys of the file as saved.
   * @param entries - Keys as edited; the saved keys when omitted.
   */
  constructor(
    readonly saved: readonly FileEntry[],
    readonly entries: readonly FileEntry[] = saved,
  ) {}

  /** Edits that turn the saved keys into the edited ones, in the order the server makes them. */
  get edits(): readonly FileEdit[] {
    this.cachedEdits ??= differences(this.saved, this.entries, []);
    return this.cachedEdits;
  }

  /** Number of edits; adding a mapping and each key inside it count apart. */
  get changeCount(): number {
    return this.edits.length;
  }

  /**
   * Keys of a mapping as edited.
   *
   * @param path - Keys leading to the mapping; empty for the top of the file.
   * @returns Its keys, or undefined if no mapping is there.
   */
  entriesAt(path: readonly string[]): readonly FileEntry[] | undefined {
    if (path.length === 0) {
      return this.entries;
    }
    const entry: FileEntry | undefined = find(this.entries, path);
    return entry?.kind === "mapping" ? entry.entries : undefined;
  }

  /**
   * Whether a key was added or its value changed.
   *
   * @param path - Keys leading to the key.
   * @returns Its state; a mapping is changed only when added.
   */
  stateOf(path: readonly string[]): EntryState {
    const saved: FileEntry | undefined = find(this.saved, path);
    const edited: FileEntry | undefined = find(this.entries, path);
    if (saved === undefined || edited === undefined || saved.kind !== edited.kind) {
      return "added";
    }
    if (saved.kind === "value" && edited.kind === "value" && !sameValue(saved, edited)) {
      return "changed";
    }
    return "original";
  }

  /**
   * The saved value of a key.
   *
   * @param path - Keys leading to the key.
   * @returns The key as saved, or undefined if it was not saved or holds keys.
   */
  savedValueOf(path: readonly string[]): FileValueEntry | undefined {
    const saved: FileEntry | undefined = find(this.saved, path);
    return saved?.kind === "value" ? saved : undefined;
  }

  /**
   * Number of edits inside a mapping.
   *
   * @param path - Keys leading to the mapping.
   * @returns The edits of keys below it, not counting its own addition.
   */
  changesUnder(path: readonly string[]): number {
    return this.edits.filter((edit: FileEdit) => edit.key.length > path.length && startsWith(edit.key, path)).length;
  }

  /**
   * Change the value of a key.
   *
   * @param path - Keys leading to the key, which must hold a value.
   * @param type - Type to write the value as.
   * @param value - The value.
   * @returns The new draft.
   * @throws {@link RangeError} If no key holding a value is there.
   */
  withValue(path: readonly string[], type: WritableEntryType, value: JsonValue): FileDraft {
    return this.replacing(path, (entry: FileEntry) => {
      if (entry.kind !== "value") {
        throw new RangeError(`${path.join(".")} holds keys, not a value`);
      }
      return { ...entry, type, value };
    });
  }

  /**
   * Return a key to its saved value.
   *
   * @param path - Keys leading to the key.
   * @returns The new draft; this one if the key was not saved with a value.
   */
  withSavedValue(path: readonly string[]): FileDraft {
    const saved: FileValueEntry | undefined = this.savedValueOf(path);
    return saved === undefined ? this : this.replacing(path, () => saved);
  }

  /**
   * Add a key at the end of a mapping.
   *
   * @param parent - Keys leading to the mapping; empty for the top of the file.
   * @param entry - The key to add; check it with `checkNewKey` first.
   * @returns The new draft.
   * @throws {@link RangeError} If no mapping is at `parent` or it already has the key.
   */
  withAdded(parent: readonly string[], entry: FileEntry): FileDraft {
    const siblings: readonly FileEntry[] | undefined = this.entriesAt(parent);
    if (siblings === undefined) {
      throw new RangeError(`No mapping is at ${parent.join(".")}`);
    }
    if (siblings.some((sibling: FileEntry) => sibling.key === entry.key)) {
      throw new RangeError(`${[...parent, entry.key].join(".")} is already there`);
    }
    if (parent.length === 0) {
      return new FileDraft(this.saved, [...this.entries, entry]);
    }
    return this.replacing(parent, (mapping: FileEntry) =>
      mapping.kind === "mapping" ? { ...mapping, entries: [...mapping.entries, entry] } : mapping,
    );
  }

  /**
   * Remove keys and everything under them.
   *
   * @param paths - Keys leading to each key to remove; paths that lead nowhere are skipped.
   * @returns The new draft.
   */
  without(paths: readonly (readonly string[])[]): FileDraft {
    let entries: readonly FileEntry[] = this.entries;
    for (const path of paths) {
      entries = removing(entries, path);
    }
    return new FileDraft(this.saved, entries);
  }

  private replacing(path: readonly string[], change: (entry: FileEntry) => FileEntry): FileDraft {
    if (find(this.entries, path) === undefined) {
      throw new RangeError(`${path.join(".")} is not in the file`);
    }
    return new FileDraft(this.saved, replacing(this.entries, path, change));
  }
}

function find(entries: readonly FileEntry[], path: readonly string[]): FileEntry | undefined {
  const [first, ...rest] = path;
  const entry: FileEntry | undefined = entries.find((candidate: FileEntry) => candidate.key === first);
  if (entry === undefined || rest.length === 0) {
    return entry;
  }
  return entry.kind === "mapping" ? find(entry.entries, rest) : undefined;
}

function replacing(entries: readonly FileEntry[], path: readonly string[], change: (entry: FileEntry) => FileEntry): readonly FileEntry[] {
  const [first, ...rest] = path;
  return entries.map((entry: FileEntry) => {
    if (entry.key !== first) {
      return entry;
    }
    if (rest.length === 0) {
      return change(entry);
    }
    return entry.kind === "mapping" ? { ...entry, entries: replacing(entry.entries, rest, change) } : entry;
  });
}

function removing(entries: readonly FileEntry[], path: readonly string[]): readonly FileEntry[] {
  const [first, ...rest] = path;
  if (rest.length === 0) {
    return entries.filter((entry: FileEntry) => entry.key !== first);
  }
  return entries.map((entry: FileEntry) =>
    entry.key === first && entry.kind === "mapping" ? { ...entry, entries: removing(entry.entries, rest) } : entry,
  );
}

function sameValue(saved: FileValueEntry, edited: FileValueEntry): boolean {
  return saved.type === edited.type && jsonEquals(saved.value, edited.value);
}

function startsWith(key: readonly string[], prefix: readonly string[]): boolean {
  return prefix.every((part: string, index: number) => key[index] === part);
}

function differences(saved: readonly FileEntry[], edited: readonly FileEntry[], prefix: readonly string[]): FileEdit[] {
  const removals: FileEdit[] = [];
  const changes: FileEdit[] = [];
  for (const before of saved) {
    const key: readonly string[] = [...prefix, before.key];
    const after: FileEntry | undefined = edited.find((entry: FileEntry) => entry.key === before.key);
    if (after === undefined) {
      removals.push({ op: "remove", key });
    } else if (before.kind === "mapping" && after.kind === "mapping") {
      changes.push(...differences(before.entries, after.entries, key));
    } else if (before.kind === "value" && after.kind === "value") {
      if (!sameValue(before, after) && after.type !== "other") {
        changes.push({ op: "set", key, type: after.type, value: after.value });
      }
    } else {
      removals.push({ op: "remove", key });
      changes.push(...additions(after, key));
    }
  }
  const additionsOfNewKeys: FileEdit[] = edited
    .filter((after: FileEntry) => !saved.some((before: FileEntry) => before.key === after.key))
    .flatMap((after: FileEntry) => additions(after, [...prefix, after.key]));
  return [...removals, ...changes, ...additionsOfNewKeys];
}

function additions(entry: FileEntry, key: readonly string[]): FileEdit[] {
  if (entry.kind === "mapping") {
    return [{ op: "add", key, type: "mapping" }, ...entry.entries.flatMap((child: FileEntry) => additions(child, [...key, child.key]))];
  }
  return entry.type === "other" ? [] : [{ op: "add", key, type: entry.type, value: entry.value }];
}
