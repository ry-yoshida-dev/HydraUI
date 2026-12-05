import { isFiniteJson } from "../json/isFiniteJson.js";
import type { JsonValue } from "../json/JsonValue.js";
import { jsonEquals } from "../json/jsonEquals.js";
import type { ConfigReference } from "../references/ConfigReference.js";
import { choosingIn, DEFAULTS_KEY, excludingIn, includingIn, namesTakenIn, referencesIn, SELF } from "../references/defaultsList.js";
import { isGroupName } from "../references/readDefaultsEntry.js";
import type { ReferenceDestination } from "../references/ReferenceDestination.js";
import { referenceEdits } from "../references/referenceEdits.js";
import { DefaultsListError } from "../references/DefaultsListError.js";
import { defaultsEntryOf, defaultsItemsOf, isEmptyDefaults, referencesOf, withoutDefaults } from "../references/fileDefaults.js";
import { checkReferenceKey, referenceIdentityOf } from "../references/referenceIdentityOf.js";
import type { ReferenceKeyProblem } from "../references/ReferenceKeyProblem.js";
import { applyFileEdits } from "./applyFileEdits.js";
import { checkNewKey } from "./checkNewKey.js";
import { addingEntry, findEntry, removingEntry, replacingEntry } from "./entryPaths.js";
import type { FileEdit, KeyPlacement } from "./FileEdit.js";
import type { FileEntry } from "./FileEntry.js";
import type { FileValueEntry } from "./FileValueEntry.js";
import { isValueOfType } from "./isValueOfType.js";
import { keptKeys } from "./keptKeys.js";
import type { NewKeyProblem } from "./NewKeyProblem.js";
import type { UnsavableChange } from "./UnsavableChange.js";
import { unsavableChangesOf } from "./unsavableChangesOf.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Changes to the keys of a YAML file not saved yet: the keys as saved, the keys as edited, and the edits that turn one into
 * the other. Each change returns a new draft; the edits are worked out from the two sets of keys, so undoing a change
 * by hand leaves no edit behind. The top-level `defaults` key is changed reference by reference, never as a key.
 */
export class FileDraft {
  private cachedEdits: readonly FileEdit[] | undefined;
  private cachedUnsavableChanges: readonly UnsavableChange[] | undefined;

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
      ...referenceEdits(defaultsItemsOf(this.saved) ?? [], defaultsItemsOf(this.entries) ?? [], itemCommentsOf(this.entries)),
      ...differences(withoutDefaults(this.saved), withoutDefaults(this.entries), []),
    ];
    return this.cachedEdits;
  }

  /** Number of edits; adding a mapping and each key inside it count apart. */
  get changeCount(): number {
    return this.edits.length;
  }

  /**
   * Where the file the edits save would differ from the keys as edited, because no edit can express the change, such
   * as a new comment on a key that stays or a reference selecting several options added back; empty when the edits
   * save the draft exactly. Keys and references added back after a removal go where they were, with their comments.
   */
  get unsavableChanges(): readonly UnsavableChange[] {
    this.cachedUnsavableChanges ??= unsavableChangesOf(applyFileEdits(this.saved, this.edits), this.entries);
    return this.cachedUnsavableChanges;
  }

  /** References of the defaults list as edited. */
  get references(): readonly ConfigReference[] {
    return referencesOf(this.entries);
  }

  /**
   * Names a new reference cannot take: the keys at the top of the file, and the group and name of every entry of the
   * defaults list, whatever its option or keyword.
   */
  get takenNames(): ReadonlySet<string> {
    return new Set([...this.entries.map((entry: FileEntry) => entry.key), ...namesTakenIn(defaultsItemsOf(this.entries) ?? [])]);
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
    const entry: FileEntry | undefined = findEntry(this.entries, path);
    return entry?.kind === "mapping" ? entry.entries : undefined;
  }

  /**
   * Change the value of a key.
   *
   * @param path - Keys leading to the key, which must hold a value.
   * @param type - Type to write the value as.
   * @param value - The value.
   * @returns The new draft.
   * @throws {@link RangeError} If no key holding a value is there, the key is the defaults list, or a number in the
   *   value is not finite.
   * @throws {@link TypeError} If the value is not of the type.
   */
  withValue(path: readonly string[], type: WritableEntryType, value: JsonValue): FileDraft {
    refuseDefaults(path);
    checkValue(path, type, value);
    return this.replacing(path, (entry: FileEntry): FileEntry => {
      switch (entry.kind) {
        case "value":
          return { ...entry, type, value };
        case "mapping":
          throw new RangeError(`${path.join(".")} holds keys, not a value`);
        default: {
          const unreachable: never = entry;
          throw new TypeError(`Unknown entry: ${JSON.stringify(unreachable)}`);
        }
      }
    });
  }

  /**
   * Add a key at the end of a mapping.
   *
   * @param parent - Keys leading to the mapping; empty for the top of the file.
   * @param entry - The key to add, with any keys inside it.
   * @returns The new draft.
   * @throws {@link RangeError} If no mapping is at `parent`, a key is not one {@link checkNewKey} accepts, the key is
   *   `defaults` at the top of the file, or a number in a value is not finite.
   * @throws {@link TypeError} If a value is not of its type.
   */
  withAdded(parent: readonly string[], entry: FileEntry): FileDraft {
    const siblings: readonly FileEntry[] | undefined = this.entriesAt(parent);
    if (siblings === undefined) {
      throw new RangeError(`No mapping is at ${parent.join(".")}`);
    }
    refuseDefaults([...parent, entry.key]);
    checkNewEntry(parent, entry, siblings);
    return new FileDraft(this.saved, addingEntry(this.entries, parent, entry));
  }

  /**
   * Remove keys and everything under them.
   *
   * @param paths - Keys leading to each key to remove; paths that lead nowhere are skipped.
   * @returns The new draft.
   * @throws {@link RangeError} If a path is the defaults list, whose references are removed with
   *   {@link FileDraft.withoutReferences}.
   */
  without(paths: readonly (readonly string[])[]): FileDraft {
    for (const path of paths) {
      refuseDefaults(path);
    }
    return new FileDraft(
      this.saved,
      paths.reduce((entries: readonly FileEntry[], path: readonly string[]) => removingEntry(entries, path), this.entries),
    );
  }

  /**
   * Choose another option for a reference of the defaults list.
   *
   * @param key - Key of the reference's entry as written.
   * @param option - The option.
   * @returns The new draft.
   * @throws {@link RangeError} If the file has no such reference, the reference selects several options, or the option
   *   is empty.
   * @throws {@link DefaultsListError} If the `defaults` key holds neither a list nor nothing.
   */
  withReferenceOption(key: string, option: string): FileDraft {
    if (option === "") {
      throw new RangeError("An option is required");
    }
    const items: readonly JsonValue[] = this.defaultsItems();
    const reference: ConfigReference | undefined = referencesIn(items).find((candidate: ConfigReference) => candidate.key === key);
    if (reference === undefined) {
      throw new RangeError(`No reference ${key} is in the defaults list`);
    }
    if (!reference.isChoosable) {
      throw new RangeError(`${key} selects several options, so no other option can be chosen`);
    }
    return this.withDefaultsItems(choosingIn(items, key, option));
  }

  /**
   * Add a reference to the defaults list, before `_self_` so that the file's own keys still come last, or at the end;
   * a file without a defaults list, or with an empty `defaults:`, gets one ending with `_self_`.
   *
   * @param group - Group, relative to the file's folder.
   * @param option - Option chosen in it.
   * @param destination - Where the config goes; under a key named after the group when omitted.
   * @returns The new draft.
   * @throws {@link RangeError} If the group cannot be written as one, the option is empty, the key is one
   *   {@link checkReferenceKey} refuses, or the file already has a reference of the same identity.
   * @throws {@link DefaultsListError} If the `defaults` key holds neither a list nor nothing.
   */
  withReference(group: string, option: string, destination: ReferenceDestination = { kind: "key", key: group }): FileDraft {
    if (!isGroupName(group)) {
      throw new RangeError(`${group} cannot be written as a group`);
    }
    if (option === "") {
      throw new RangeError("An option is required");
    }
    const taken: ReadonlySet<string> = this.takenNames;
    switch (destination.kind) {
      case "key": {
        const problem: ReferenceKeyProblem | undefined = checkReferenceKey(destination.key, taken);
        if (problem !== undefined) {
          throw new RangeError(`${destination.key} cannot be the key of a reference: ${problem}`);
        }
        break;
      }
      case "here":
      case "global":
        break;
      default: {
        const unreachable: never = destination;
        throw new TypeError(`Unknown reference destination: ${JSON.stringify(unreachable)}`);
      }
    }
    const identity: string = referenceIdentityOf(group, destination);
    if (taken.has(identity)) {
      throw new RangeError(`${identity} is already in the file`);
    }
    if (defaultsItemsOf(this.entries) === undefined && this.defaultsItems().length === 0) {
      const started: FileEntry = { kind: "value", key: DEFAULTS_KEY, type: "other", value: [{ [identity]: option }, SELF], comment: null };
      return new FileDraft(
        this.saved,
        defaultsEntryOf(this.entries) !== undefined
          ? replacingEntry(this.entries, [DEFAULTS_KEY], () => started)
          : [started, ...this.entries],
      );
    }
    return this.withDefaultsItems(includingIn(this.defaultsItems(), identity, option));
  }

  /**
   * Remove references from the defaults list. A list the draft started, left with no entry, goes back to how it was
   * saved: absent, or an empty `defaults:`.
   *
   * @param keys - Keys of the references' entries as written; keys of no reference are skipped.
   * @returns The new draft.
   * @throws {@link DefaultsListError} If the `defaults` key holds neither a list nor nothing.
   */
  withoutReferences(keys: ReadonlySet<string>): FileDraft {
    const items: readonly JsonValue[] = this.defaultsItems();
    return keys.size === 0 || defaultsItemsOf(this.entries) === undefined ? this : this.withDefaultsItems(excludingIn(items, keys));
  }

  /** Items of the defaults list as edited; none for a file without one or with an empty `defaults:`. */
  private defaultsItems(): readonly JsonValue[] {
    const defaults: FileEntry | undefined = defaultsEntryOf(this.entries);
    if (defaults === undefined || isEmptyDefaults(defaults)) {
      return [];
    }
    const items: readonly JsonValue[] | undefined = defaultsItemsOf(this.entries);
    if (items === undefined) {
      throw new DefaultsListError("The defaults key of the file holds neither a list nor nothing");
    }
    return items;
  }

  private withDefaultsItems(items: readonly JsonValue[]): FileDraft {
    if (defaultsItemsOf(this.saved) === undefined && items.every((item: JsonValue) => item === SELF)) {
      const saved: FileEntry | undefined = defaultsEntryOf(this.saved);
      return new FileDraft(
        this.saved,
        saved === undefined ? withoutDefaults(this.entries) : replacingEntry(this.entries, [DEFAULTS_KEY], () => saved),
      );
    }
    return new FileDraft(
      this.saved,
      replacingEntry(this.entries, [DEFAULTS_KEY], (entry: FileEntry) =>
        entry.kind === "value" ? { ...entry, type: "other", value: items } : entry,
      ),
    );
  }

  private replacing(path: readonly string[], change: (entry: FileEntry) => FileEntry): FileDraft {
    if (findEntry(this.entries, path) === undefined) {
      throw new RangeError(`${path.join(".")} is not in the file`);
    }
    return new FileDraft(this.saved, replacingEntry(this.entries, path, change));
  }
}

function refuseDefaults(path: readonly string[]): void {
  if (path.length === 1 && path[0] === DEFAULTS_KEY) {
    throw new RangeError("The defaults list is changed reference by reference");
  }
}

function checkValue(path: readonly string[], type: WritableEntryType, value: JsonValue): void {
  checkFinite(path, value);
  if (!isValueOfType(value, type)) {
    throw new TypeError(`${path.join(".")} must hold a value of type ${type}, given: ${JSON.stringify(value)}`);
  }
}

function checkNewEntry(parent: readonly string[], entry: FileEntry, siblings: readonly FileEntry[]): void {
  const path: readonly string[] = [...parent, entry.key];
  const problem: NewKeyProblem | undefined = checkNewKey(entry.key, siblings);
  if (problem !== undefined) {
    throw new RangeError(`${path.join(".")} cannot be added: ${problem}`);
  }
  switch (entry.kind) {
    case "mapping":
      entry.entries.forEach((child: FileEntry, index: number) => checkNewEntry(path, child, entry.entries.slice(0, index)));
      return;
    case "value":
      if (entry.type === "other") {
        checkFinite(path, entry.value);
      } else {
        checkValue(path, entry.type, entry.value);
      }
      return;
    default: {
      const unreachable: never = entry;
      throw new TypeError(`Unknown entry: ${JSON.stringify(unreachable)}`);
    }
  }
}

function checkFinite(path: readonly string[], value: JsonValue): void {
  if (!isFiniteJson(value)) {
    throw new RangeError(`${path.join(".")} must hold finite numbers only`);
  }
}

function sameValue(saved: FileValueEntry, edited: FileValueEntry): boolean {
  return saved.type === edited.type && jsonEquals(saved.value, edited.value);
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

function itemCommentsOf(entries: readonly FileEntry[]): ReadonlyMap<string, readonly string[]> {
  return defaultsEntryOf(entries)?.layout?.itemLeadingComments ?? new Map();
}
