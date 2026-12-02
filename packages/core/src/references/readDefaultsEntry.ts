import { parseGroupKey } from "../document/parseGroupKey.js";
import type { GroupKey } from "../document/GroupKey.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { DefaultsEntry } from "./DefaultsEntry.js";

const KEYWORDS: ReadonlySet<string> = new Set(["optional", "override"]);
const GROUP_NAME: RegExp = /^\/?[^\s@/]+(?:\/[^\s@/]+)*$/;
const GLOBAL_PACKAGE: string = "_global_";
const HERE_PACKAGE: string = "_here_";

/**
 * Read an item of a defaults list as an entry naming a group: a mapping of one key, `group` or `group@package` after
 * any `optional` and `override` keywords, to its option. Strings such as `_self_` or a structured config, and mappings
 * of other shapes, are not entries.
 *
 * @param item - Item of the list.
 * @returns The entry, or undefined if the item is none.
 */
export function readDefaultsEntry(item: JsonValue): DefaultsEntry | undefined {
  if (item === null || typeof item !== "object" || Array.isArray(item)) {
    return undefined;
  }
  const pairs: readonly (readonly [string, JsonValue])[] = Object.entries(item);
  const [pair] = pairs;
  if (pair === undefined || pairs.length !== 1) {
    return undefined;
  }
  const [key, option] = pair;
  const words: readonly string[] = key.split(/\s+/).filter((word: string) => word !== "");
  const keywords: readonly string[] = words.slice(0, -1);
  const identity: string | undefined = words.at(-1);
  if (identity === undefined || !keywords.every((word: string) => KEYWORDS.has(word))) {
    return undefined;
  }
  const groupKey: GroupKey = parseGroupKey(identity);
  if (!isGroupName(groupKey.group) || groupKey.package === "" || groupKey.package?.includes("@") === true) {
    return undefined;
  }
  return {
    key,
    identity,
    keyword: keywords.includes("override") ? "override" : keywords.includes("optional") ? "optional" : undefined,
    group: groupKey.group,
    package: groupKey.package,
    option,
  };
}

/**
 * Whether text can be written as a group in a defaults list: folders separated by `/`, optionally starting with `/`,
 * without whitespace or `@`.
 *
 * @param text - The text.
 * @returns True if it is a group name.
 */
export function isGroupName(text: string): boolean {
  return GROUP_NAME.test(text);
}

/**
 * Key the config an entry refers to is placed at, as shown beside the file's other keys: the package if given, else
 * the group. `_global_` places it at the top, so the group names it; `_global_.x` places it at `x`.
 *
 * @param entry - The entry.
 * @returns The name.
 */
export function nameOfEntry(entry: DefaultsEntry): string {
  const group: string = entry.group.replace(/^\//, "");
  const packageName: string | undefined = entry.package;
  if (packageName === undefined || packageName === GLOBAL_PACKAGE || packageName === HERE_PACKAGE) {
    return group;
  }
  return packageName.startsWith(`${GLOBAL_PACKAGE}.`) ? packageName.slice(GLOBAL_PACKAGE.length + 1) : packageName;
}
