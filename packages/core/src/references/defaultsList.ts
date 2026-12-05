import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "./ConfigReference.js";
import type { DefaultsEntry } from "./DefaultsEntry.js";
import { nameOfEntry, readDefaultsEntry } from "./readDefaultsEntry.js";
import type { ReferenceEdit } from "./ReferenceEdit.js";
import { referenceTargetOf } from "./referenceTargetOf.js";

/** Top-level key Hydra reads the defaults list from. */
export const DEFAULTS_KEY: string = "defaults";

/** Item of a defaults list standing for the file's own keys. */
export const SELF: string = "_self_";

/**
 * References of a defaults list: its entries `group: option`, and `group: [option, ...]` selecting several options.
 * Entries overriding the choice of another config (`override group: option`), entries without an option, and items
 * that are not entries, such as `_self_`, are left out.
 *
 * @param items - Items of the list.
 * @returns References in the order written.
 */
export function referencesIn(items: readonly JsonValue[]): readonly ConfigReference[] {
  return items.flatMap((item: JsonValue): ConfigReference[] => {
    const reference: ConfigReference | undefined = referenceOf(item);
    return reference === undefined ? [] : [reference];
  });
}

function referenceOf(item: JsonValue): ConfigReference | undefined {
  const entry: DefaultsEntry | undefined = readDefaultsEntry(item);
  if (entry === undefined || entry.keyword === "override") {
    return undefined;
  }
  const base = { key: entry.key, identity: entry.identity, group: entry.group, name: nameOfEntry(entry) } as const;
  if (typeof entry.option === "string") {
    return { ...base, target: referenceTargetOf(entry.group, entry.package, entry.option), isChoosable: true, option: entry.option };
  }
  if (!Array.isArray(entry.option)) {
    return undefined;
  }
  const options: readonly string[] = entry.option.filter((option: JsonValue): option is string => typeof option === "string");
  return options.length === entry.option.length
    ? { ...base, target: referenceTargetOf(entry.group, entry.package, undefined), isChoosable: false, options }
    : undefined;
}

/**
 * Names a new reference cannot take: the identity and the name of every entry, whatever its option or keyword, since
 * the server finds entries by identity and the names are keys of the composed config.
 *
 * @param items - Items of the list.
 * @returns The names.
 */
export function namesTakenIn(items: readonly JsonValue[]): ReadonlySet<string> {
  const names: Set<string> = new Set();
  for (const item of items) {
    const entry: DefaultsEntry | undefined = readDefaultsEntry(item);
    if (entry !== undefined) {
      names.add(entry.identity);
      names.add(nameOfEntry(entry));
    }
  }
  return names;
}

/**
 * Items with the option of one entry replaced.
 *
 * @param items - Items of the list.
 * @param key - Key of the entry as written.
 * @param option - The new option.
 * @returns The new items.
 */
export function choosingIn(items: readonly JsonValue[], key: string, option: string): readonly JsonValue[] {
  return items.map((item: JsonValue) => (readDefaultsEntry(item)?.key === key ? { [key]: option } : item));
}

/**
 * Items with an entry added before `_self_`, or at the end without one.
 *
 * @param items - Items of the list.
 * @param key - Key of the new entry.
 * @param option - Its option.
 * @returns The new items.
 */
export function includingIn(items: readonly JsonValue[], key: string, option: string): readonly JsonValue[] {
  const self: number = items.indexOf(SELF);
  const at: number = self < 0 ? items.length : self;
  return [...items.slice(0, at), { [key]: option }, ...items.slice(at)];
}

/**
 * Items without the references of some keys; other entries of those keys, such as overrides, stay.
 *
 * @param items - Items of the list.
 * @param keys - Keys of the references as written.
 * @returns The new items.
 */
export function excludingIn(items: readonly JsonValue[], keys: ReadonlySet<string>): readonly JsonValue[] {
  return items.filter((item: JsonValue) => {
    const reference: ConfigReference | undefined = referenceOf(item);
    return reference === undefined || !keys.has(reference.key);
  });
}

/**
 * Items as the server leaves them after an edit, finding the entry by its identity as the server does.
 *
 * @param items - Items of the list; undefined if the file has none or its `defaults` key is empty.
 * @param edit - The edit.
 * @returns The new items, or undefined if the server refuses the edit.
 */
export function afterReferenceEdit(items: readonly JsonValue[] | undefined, edit: ReferenceEdit): readonly JsonValue[] | undefined {
  if (items === undefined) {
    return edit.op === "include" ? [{ [edit.key ?? edit.group]: edit.option }, SELF] : undefined;
  }
  const index: number = items.findIndex((item: JsonValue) => readDefaultsEntry(item)?.identity === edit.group);
  const entry: DefaultsEntry | undefined = index < 0 ? undefined : readDefaultsEntry(items[index] ?? null);
  switch (edit.op) {
    case "choose":
      return entry === undefined || isMultiple(entry.option)
        ? undefined
        : items.map((item: JsonValue, at: number) => (at === index ? { [entry.key]: edit.option } : item));
    case "include":
      return entry === undefined ? includingAt(items, edit) : undefined;
    case "exclude":
      return entry === undefined ? undefined : items.filter((_: JsonValue, at: number) => at !== index);
    default: {
      const unreachable: never = edit;
      throw new TypeError(`Unknown reference edit: ${JSON.stringify(unreachable)}`);
    }
  }
}

function includingAt(items: readonly JsonValue[], edit: ReferenceEdit & { readonly op: "include" }): readonly JsonValue[] | undefined {
  const anchor: string | undefined = edit.before ?? edit.after;
  if (anchor === undefined) {
    return includingIn(items, edit.key ?? edit.group, edit.option);
  }
  const index: number = items.findIndex((item: JsonValue) => itemNameOf(item) === anchor);
  if (index < 0) {
    return undefined;
  }
  const at: number = edit.before === undefined ? index + 1 : index;
  return [...items.slice(0, at), { [edit.key ?? edit.group]: edit.option }, ...items.slice(at)];
}

/**
 * Name an edit gives an item of a defaults list by: its identity for an entry, `_self_` for the file's own keys.
 *
 * @param item - Item of the list.
 * @returns The name, or undefined for an item no edit can name, such as a plain string.
 */
export function itemNameOf(item: JsonValue): string | undefined {
  return item === SELF ? SELF : readDefaultsEntry(item)?.identity;
}

function isMultiple(option: JsonValue): boolean {
  return option !== null && typeof option === "object";
}
