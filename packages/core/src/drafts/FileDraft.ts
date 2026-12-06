import { isFiniteJson } from "../json/isFiniteJson.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "../references/ConfigReference.js";
import { choosingIn, DEFAULTS_KEY, excludingIn, includingIn, SELF } from "../references/defaultsList.js";
import { FileDefaultsList } from "../references/FileDefaultsList.js";
import { withDefaultsEntry, withDefaultsItems } from "../references/fileDefaults.js";
import { isGroupName } from "../references/readDefaultsEntry.js";
import type { ReferenceDestination } from "../references/ReferenceDestination.js";
import { checkReferenceKey, referenceIdentityOf } from "../references/referenceIdentityOf.js";
import type { ReferenceKeyProblem } from "../references/ReferenceKeyProblem.js";
import { applyFileEdits } from "./applyFileEdits.js";
import type { ConfigFileContent } from "../content/ConfigFileContent.js";
import type { EditScope } from "../content/EditScope.js";
import { DraftRefusal } from "./DraftRefusal.js";
import { checkNewKey } from "../content/checkNewKey.js";
import { addingEntry, findEntry, removingEntry, replacingEntry } from "../content/entryPaths.js";
import type { FileEdit } from "./FileEdit.js";
import { fileEditsBetween } from "./fileEditsBetween.js";
import type { FileEntry } from "../content/FileEntry.js";
import { isValueOfType } from "../content/isValueOfType.js";
import type { NewKeyProblem } from "../content/NewKeyProblem.js";
import type { UnsavableChange } from "./UnsavableChange.js";
import { unsavableChangesOf } from "./unsavableChangesOf.js";
import type { WritableEntryType } from "../content/ValueEntryType.js";

/**
 * Changes to the keys of a YAML file not saved yet: the keys as saved, the keys as edited, and the edits that turn one into
 * the other. Each change returns a new draft; the edits are worked out from the two sets of keys, so undoing a change
 * by hand leaves no edit behind. The top-level `defaults` key is changed reference by reference, never as a key.
 *
 * A change the keys cannot take, such as a value of the wrong type or a key already there, throws a {@link DraftRefusal}.
 * So does adding or removing keys or references in a file whose edit scope is `values`, as the server would refuse it.
 */
export class FileDraft {
  private cachedEdits: readonly FileEdit[] | undefined;
  private cachedUnsavableChanges: readonly UnsavableChange[] | undefined;
  private cachedDefaults: FileDefaultsList | undefined;
  private cachedTakenNames: ReadonlySet<string> | undefined;

  /**
   * @param saved - Keys of the file as saved.
   * @param entries - Keys as edited; the saved keys when omitted.
   * @param scope - Edits the server accepts for the file; all of them when omitted.
   */
  constructor(
    readonly saved: readonly FileEntry[],
    readonly entries: readonly FileEntry[] = saved,
    readonly scope: EditScope = "full",
  ) {}

  /**
   * Draft of a file as last read or saved, with no change yet.
   *
   * @param content - The file.
   * @returns The draft.
   * @throws {@link DraftRefusal} If the top of the file is not a mapping of keys.
   */
  static of(content: ConfigFileContent): FileDraft {
    if (content.entries === null) {
      throw new DraftRefusal("not-a-mapping", `${content.path} is not a mapping of keys, so its keys cannot be changed`);
    }
    return new FileDraft(content.entries, content.entries, content.editScope);
  }

  /** Edits that turn the saved keys into the edited ones, in the order the server makes them. */
  get edits(): readonly FileEdit[] {
    this.cachedEdits ??= fileEditsBetween(this.saved, this.entries);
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
    return this.defaults.references;
  }

  /**
   * Names a new reference cannot take: the keys at the top of the file, and the group and name of every entry of the
   * defaults list, whatever its option or keyword.
   */
  get takenNames(): ReadonlySet<string> {
    this.cachedTakenNames ??= new Set([...this.entries.map((entry: FileEntry) => entry.key), ...this.defaults.takenNames]);
    return this.cachedTakenNames;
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
   * @throws {@link DraftRefusal} If no key holding a value is there, the key is the defaults list, or the value is not
   *   of the type or holds a number that is not finite.
   */
  withValue(path: readonly string[], type: WritableEntryType, value: JsonValue): FileDraft {
    refuseDefaults(path);
    checkValue(path, type, value);
    return this.replacing(path, (entry: FileEntry): FileEntry => {
      switch (entry.kind) {
        case "value":
          return { ...entry, type, value };
        case "mapping":
          throw new DraftRefusal("holds-keys", `${path.join(".")} holds keys, not a value`);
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
   * @throws {@link DraftRefusal} If the edit scope is `values`, no mapping is at `parent`, a key is not one
   *   {@link checkNewKey} accepts, the key is `defaults` at the top of the file, or a value is not of its type or holds a
   *   number that is not finite.
   */
  withAdded(parent: readonly string[], entry: FileEntry): FileDraft {
    this.refuseValuesScope("Keys");
    const siblings: readonly FileEntry[] | undefined = this.entriesAt(parent);
    if (siblings === undefined) {
      throw new DraftRefusal("missing-key", `No mapping is at ${parent.join(".")}`);
    }
    refuseDefaults([...parent, entry.key]);
    checkNewEntry(parent, entry, siblings);
    return this.withEntries(addingEntry(this.entries, parent, entry));
  }

  /**
   * Remove keys and everything under them.
   *
   * @param paths - Keys leading to each key to remove; paths that lead nowhere are skipped.
   * @returns The new draft.
   * @throws {@link DraftRefusal} If the edit scope is `values`, or a path is the defaults list, whose references are
   *   removed with {@link FileDraft.withoutReferences}.
   */
  without(paths: readonly (readonly string[])[]): FileDraft {
    this.refuseValuesScope("Keys");
    for (const path of paths) {
      refuseDefaults(path);
    }
    return this.withEntries(
      paths.reduce((entries: readonly FileEntry[], path: readonly string[]) => removingEntry(entries, path), this.entries),
    );
  }

  /**
   * Choose another option for a reference of the defaults list.
   *
   * @param key - Key of the reference's entry as written.
   * @param option - The option.
   * @returns The new draft.
   * @throws {@link DraftRefusal} If the option is empty, the `defaults` key holds neither a list nor nothing, the file
   *   has no such reference, or the reference selects several options.
   */
  withReferenceOption(key: string, option: string): FileDraft {
    if (option === "") {
      throw new DraftRefusal("missing-option", "An option is required");
    }
    const items: readonly JsonValue[] | undefined = this.listItems();
    const reference: ConfigReference | undefined = this.references.find((candidate: ConfigReference) => candidate.key === key);
    if (items === undefined || reference === undefined) {
      throw new DraftRefusal("missing-reference", `No reference ${key} is in the defaults list`);
    }
    if (!reference.isChoosable) {
      throw new DraftRefusal("not-choosable", `${key} selects several options, so no other option can be chosen`);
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
   * @throws {@link DraftRefusal} If the edit scope is `values`, the group cannot be written as one, the option is empty,
   *   the file already has a reference of the same identity, the key is one {@link checkReferenceKey} refuses, or the
   *   `defaults` key holds neither a list nor nothing.
   */
  withReference(group: string, option: string, destination: ReferenceDestination = { kind: "key", key: group }): FileDraft {
    this.refuseValuesScope("References");
    if (!isGroupName(group)) {
      throw new DraftRefusal("invalid-group", `${group} cannot be written as a group`);
    }
    if (option === "") {
      throw new DraftRefusal("missing-option", "An option is required");
    }
    const taken: ReadonlySet<string> = this.takenNames;
    // Checked before the key, which is the identity itself when the config goes under the group's own name.
    const identity: string = referenceIdentityOf(group, destination);
    if (taken.has(identity)) {
      throw new DraftRefusal("duplicate-reference", `${identity} is already in the file`);
    }
    switch (destination.kind) {
      case "key": {
        const problem: ReferenceKeyProblem | undefined = checkReferenceKey(destination.key, taken);
        if (problem !== undefined) {
          throw new DraftRefusal("invalid-key", `${destination.key} cannot be the key of a reference: ${problem}`);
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
    const items: readonly JsonValue[] | undefined = this.listItems();
    return this.withDefaultsItems(items === undefined ? [{ [identity]: option }, SELF] : includingIn(items, identity, option));
  }

  /**
   * Remove references from the defaults list. A list the draft started, left with no entry, goes back to how it was
   * saved: absent, or an empty `defaults:`.
   *
   * @param keys - Keys of the references' entries as written; keys of no reference are skipped.
   * @returns The new draft.
   * @throws {@link DraftRefusal} If the edit scope is `values`, or the `defaults` key holds neither a list nor nothing.
   */
  withoutReferences(keys: ReadonlySet<string>): FileDraft {
    this.refuseValuesScope("References");
    const items: readonly JsonValue[] | undefined = this.listItems();
    return keys.size === 0 || items === undefined ? this : this.withDefaultsItems(excludingIn(items, keys));
  }

  /** Defaults list as edited. */
  private get defaults(): FileDefaultsList {
    this.cachedDefaults ??= FileDefaultsList.of(this.entries);
    return this.cachedDefaults;
  }

  /**
   * Items of the defaults list as edited, to change references in.
   *
   * @returns The items, or undefined for a file without a list or with an empty `defaults:`.
   * @throws {@link DraftRefusal} If the `defaults` key holds neither a list nor nothing.
   */
  private listItems(): readonly JsonValue[] | undefined {
    const state: FileDefaultsList["state"] = this.defaults.state;
    switch (state) {
      case "list":
        return this.defaults.items;
      case "absent":
      case "empty":
        return undefined;
      case "other":
        throw new DraftRefusal("defaults-not-a-list", "The defaults key of the file holds neither a list nor nothing");
      default: {
        const unreachable: never = state;
        throw new TypeError(`Unknown defaults list state: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  private withDefaultsItems(items: readonly JsonValue[]): FileDraft {
    const saved: FileDefaultsList = FileDefaultsList.of(this.saved);
    const state: FileDefaultsList["state"] = saved.state;
    switch (state) {
      case "list":
        return this.withEntries(withDefaultsItems(this.entries, items));
      case "absent":
      case "empty":
      case "other":
        // A list the draft started goes back to how it was saved, absent or empty, once it holds nothing but `_self_`.
        return this.withEntries(
          items.every((item: JsonValue) => item === SELF)
            ? withDefaultsEntry(this.entries, saved.entry)
            : withDefaultsItems(this.entries, items),
        );
      default: {
        const unreachable: never = state;
        throw new TypeError(`Unknown defaults list state: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  private replacing(path: readonly string[], change: (entry: FileEntry) => FileEntry): FileDraft {
    if (findEntry(this.entries, path) === undefined) {
      throw new DraftRefusal("missing-key", `${path.join(".")} is not in the file`);
    }
    return this.withEntries(replacingEntry(this.entries, path, change));
  }

  private withEntries(entries: readonly FileEntry[]): FileDraft {
    return new FileDraft(this.saved, entries, this.scope);
  }

  private refuseValuesScope(what: "Keys" | "References"): void {
    if (this.scope === "values") {
      throw new DraftRefusal("outside-edit-scope", `${what} cannot be added or removed: the server edits values only`);
    }
  }
}

function refuseDefaults(path: readonly string[]): void {
  if (path.length === 1 && path[0] === DEFAULTS_KEY) {
    throw new DraftRefusal("defaults-key", "The defaults list is changed reference by reference");
  }
}

function checkValue(path: readonly string[], type: WritableEntryType, value: JsonValue): void {
  checkFinite(path, value);
  if (!isValueOfType(value, type)) {
    throw new DraftRefusal("wrong-type", `${path.join(".")} must hold a value of type ${type}, given: ${JSON.stringify(value)}`);
  }
}

function checkNewEntry(parent: readonly string[], entry: FileEntry, siblings: readonly FileEntry[]): void {
  const path: readonly string[] = [...parent, entry.key];
  const problem: NewKeyProblem | undefined = checkNewKey(entry.key, siblings);
  if (problem !== undefined) {
    throw new DraftRefusal("invalid-key", `${path.join(".")} cannot be added: ${problem}`);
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
    throw new DraftRefusal("not-finite", `${path.join(".")} must hold finite numbers only`);
  }
}
