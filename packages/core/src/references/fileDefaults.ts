import type { FileEntry } from "../content/FileEntry.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "./ConfigReference.js";
import { DEFAULTS_KEY, referencesIn } from "./defaultsList.js";

/**
 * References of a YAML file: the entries `group: option` of its defaults list. Entries overriding the choice of
 * another config (`override group: option`), entries without an option and items that are not entries, such as
 * `_self_` or a structured config, are left out.
 *
 * @param entries - Keys at the top of the file.
 * @returns References in the order written; none if the file has no defaults list.
 */
export function referencesOf(entries: readonly FileEntry[]): readonly ConfigReference[] {
  return referencesIn(defaultsItemsOf(entries) ?? []);
}

/**
 * The top-level `defaults` key of a file.
 *
 * @param entries - Keys at the top of the file.
 * @returns The key, or undefined if the file has none.
 */
export function defaultsEntryOf(entries: readonly FileEntry[]): FileEntry | undefined {
  return entries.find((entry: FileEntry) => entry.key === DEFAULTS_KEY);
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
 * Items of a file's defaults list.
 *
 * @param entries - Keys at the top of the file.
 * @returns The items, or undefined if the file has no `defaults` key or it does not hold a list.
 */
export function defaultsItemsOf(entries: readonly FileEntry[]): readonly JsonValue[] | undefined {
  const defaults: FileEntry | undefined = defaultsEntryOf(entries);
  return defaults?.kind === "value" && Array.isArray(defaults.value) ? defaults.value : undefined;
}

/**
 * Whether a `defaults` key is written empty, as `defaults:`, which a new reference starts a list in.
 *
 * @param defaults - The key, if the file has one.
 * @returns True for a key holding null.
 */
export function isEmptyDefaults(defaults: FileEntry | undefined): boolean {
  return defaults?.kind === "value" && defaults.value === null;
}
