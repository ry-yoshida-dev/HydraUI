import { groupPathOf } from "./groupPathOf.js";

/**
 * Config path a group's option is merged into, as the defaults list places it: the package of `group@package`, or
 * the group path with dots. Packages set inside the option file, such as `_global_`, are not known here.
 *
 * @param key - Group key, such as `detector/backbone` or `sink@output`.
 * @returns The dotted section path.
 */
export function groupSectionPath(key: string): string {
  const at: number = key.indexOf("@");
  return at === -1 ? groupPathOf(key).replaceAll("/", ".") : key.slice(at + 1);
}
