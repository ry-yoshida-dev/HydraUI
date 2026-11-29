import type { JsonValue } from "../json/JsonValue.js";
import { jsonEquals } from "../json/jsonEquals.js";
import { referenceEdits } from "../references/referenceEdits.js";
import { DEFAULTS_KEY, referencesOf } from "../references/referencesOf.js";
import type { FileEdit } from "./FileEdit.js";
import type { FileEntry } from "./FileEntry.js";
import type { FileValueEntry } from "./FileValueEntry.js";
import type { WritableEntryType } from "./ValueEntryType.js";

const SELF: string = "_self_";

/**
 * Changes to the keys of a YAML file not saved yet: the keys as saved, the keys as edited, and the edits that turn one into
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
    // The defaults list is saved reference by reference, keeping its comments, instead of as one value.
    this.cachedEdits ??= [
      ...referenceEdits(this.saved, this.entries),
      ...differences(withoutDefaults(this.saved), withoutDefaults(this.entries), []),
    ];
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

  /**
   * Choose another option for a reference of the defaults list.
   *
   * @param key - Key of the reference's entry as written.
   * @param option - The option.
   * @returns The new draft.
   * @throws {@link RangeError} If the file has no such reference.
   */
  withReferenceOption(key: string, option: string): FileDraft {
    if (!referencesOf(this.entries).some((reference) => reference.key === key)) {
      throw new RangeError(`No reference ${key} is in the defaults list`);
    }
    return this.withDefaults((items: readonly JsonValue[]) =>
      items.map((item: JsonValue) => (isEntryOf(item, key) ? { [key]: option } : item)),
    );
  }

  /**
   * Add a reference to the defaults list, before `_self_` so that the file's own keys still come last, or at the end;
   * a file without a defaults list gets one, ending with `_self_`.
   *
   * @param group - Group, relative to the file's folder.
   * @param option - Option chosen in it.
   * @returns The new draft.
   * @throws {@link RangeError} If the file already has a key or a reference of the group's name.
   */
  withReference(group: string, option: string): FileDraft {
    const isTaken: boolean =
      this.entries.some((entry: FileEntry) => entry.key === group) ||
      referencesOf(this.entries).some((reference) => reference.key === group || reference.name === group);
    if (isTaken) {
      throw new RangeError(`${group} is already in the file`);
    }
    if (!this.entries.some((entry: FileEntry) => entry.key === DEFAULTS_KEY)) {
      const defaults: FileEntry = { kind: "value", key: DEFAULTS_KEY, type: "other", value: [{ [group]: option }, SELF], comment: null };
      return new FileDraft(this.saved, [defaults, ...this.entries]);
    }
    return this.withDefaults((items: readonly JsonValue[]) => {
      const self: number = items.indexOf(SELF);
      const at: number = self < 0 ? items.length : self;
      return [...items.slice(0, at), { [group]: option }, ...items.slice(at)];
    });
  }

  /**
   * Remove references from the defaults list.
   *
   * @param keys - Keys of the references' entries as written; keys of no reference are skipped.
   * @returns The new draft.
   */
  withoutReferences(keys: ReadonlySet<string>): FileDraft {
    return this.withDefaults((items: readonly JsonValue[]) =>
      items.filter((item: JsonValue) => ![...keys].some((key: string) => isEntryOf(item, key))),
    );
  }

  private withDefaults(change: (items: readonly JsonValue[]) => readonly JsonValue[]): FileDraft {
    return new FileDraft(
      this.saved,
      this.entries.map((entry: FileEntry) =>
        entry.key === DEFAULTS_KEY && entry.kind === "value" && Array.isArray(entry.value)
          ? { ...entry, type: "other", value: [...change(entry.value)] }
          : entry,
      ),
    );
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

function withoutDefaults(entries: readonly FileEntry[]): readonly FileEntry[] {
  return entries.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY);
}

function isEntryOf(item: JsonValue, key: string): boolean {
  return item !== null && typeof item === "object" && !Array.isArray(item) && Object.keys(item).length === 1 && key in item;
}

function sameValue(saved: FileValueEntry, edited: FileValueEntry): boolean {
  return saved.type === edited.type && jsonEquals(saved.value, edited.value);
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
