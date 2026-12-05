import { replacingEntry } from "../content/entryPaths.js";
import type { FileEntry } from "../content/FileEntry.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "./ConfigReference.js";
import { DEFAULTS_KEY } from "./defaultsList.js";
import { FileDefaultsList } from "./FileDefaultsList.js";

/**
 * References of a YAML file: the entries `group: option` of its defaults list. Entries overriding the choice of
 * another config (`override group: option`), entries without an option and items that are not entries, such as
 * `_self_` or a structured config, are left out.
 *
 * @param entries - Keys at the top of the file.
 * @returns References in the order written; none if the file has no defaults list.
 */
export function referencesOf(entries: readonly FileEntry[]): readonly ConfigReference[] {
  return FileDefaultsList.of(entries).references;
}

/**
 * Keys at the top of a file other than `defaults`, which is changed reference by reference.
 *
 * @param entries - Keys at the top of the file.
 * @returns The keys in their order.
 */
export function withoutDefaults(entries: readonly FileEntry[]): readonly FileEntry[] {
  return entries.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY);
}

/**
 * Keys of a file whose defaults list holds other items: the `defaults` key keeps its place and comments, and a file
 * without one gets one at the top.
 *
 * @param entries - Keys at the top of the file.
 * @param items - Items of the list.
 * @returns The new keys.
 */
export function withDefaultsItems(entries: readonly FileEntry[], items: readonly JsonValue[]): readonly FileEntry[] {
  if (!entries.some((entry: FileEntry) => entry.key === DEFAULTS_KEY)) {
    return [{ kind: "value", key: DEFAULTS_KEY, type: "other", value: items, comment: null }, ...entries];
  }
  return replacingEntry(entries, [DEFAULTS_KEY], (entry: FileEntry) =>
    entry.kind === "value" ? { ...entry, type: "other", value: items } : entry,
  );
}

/**
 * Keys of a file with its `defaults` key replaced by another, or removed.
 *
 * @param entries - Keys at the top of the file.
 * @param defaults - The `defaults` key to put in place of the file's; none removes it.
 * @returns The new keys.
 */
export function withDefaultsEntry(entries: readonly FileEntry[], defaults: FileEntry | undefined): readonly FileEntry[] {
  return defaults === undefined ? withoutDefaults(entries) : replacingEntry(entries, [DEFAULTS_KEY], () => defaults);
}
