import type { FileEntry } from "../content/FileEntry.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "./ConfigReference.js";

/** Top-level key Hydra reads the defaults list from. */
export const DEFAULTS_KEY: string = "defaults";

const ENTRY_KEY: RegExp = /^(?:(optional|override)\s+)?([^\s@]+)(?:@(\S+))?$/;

/**
 * References of a YAML file: the entries `group: option` of its defaults list. Entries overriding the choice of
 * another config (`override group: option`), entries without an option and entries that are not groups, such as
 * `_self_` or a structured config, are left out.
 *
 * @param entries - Keys at the top of the file.
 * @returns References in the order written; none if the file has no defaults list.
 */
export function referencesOf(entries: readonly FileEntry[]): readonly ConfigReference[] {
  const defaults: FileEntry | undefined = entries.find((entry: FileEntry) => entry.key === DEFAULTS_KEY);
  if (defaults?.kind !== "value" || !Array.isArray(defaults.value)) {
    return [];
  }
  return defaults.value.flatMap((item: JsonValue) => {
    const reference: ConfigReference | undefined = referenceOf(item);
    return reference === undefined ? [] : [reference];
  });
}

function referenceOf(item: JsonValue): ConfigReference | undefined {
  if (item === null || typeof item !== "object" || Array.isArray(item)) {
    return undefined;
  }
  const pairs: readonly (readonly [string, JsonValue])[] = Object.entries(item);
  const [pair] = pairs;
  if (pair === undefined || pairs.length !== 1) {
    return undefined;
  }
  const [key, option] = pair;
  const match: RegExpExecArray | null = ENTRY_KEY.exec(key);
  if (match === null || match[1] === "override" || typeof option !== "string") {
    return undefined;
  }
  const group: string = match[2] ?? key;
  return { key, group, option, name: match[3] ?? group.replace(/^\//, "") };
}
