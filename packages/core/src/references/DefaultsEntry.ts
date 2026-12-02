import type { JsonValue } from "../json/JsonValue.js";

/**
 * Item `key: option` of a defaults list naming a config group, whatever its option or keyword.
 */
export interface DefaultsEntry {
  /** Key as written, such as `source`, `sink@output`, `optional tracker` or `override /detector/neck`. */
  readonly key: string;
  /** Key without its keywords, `group` or `group@package`, by which the server finds the entry. */
  readonly identity: string;
  /** Keyword before the group, if any; `override` when both are written. */
  readonly keyword: "optional" | "override" | undefined;
  /** Group as written, relative to the file's folder unless it starts with `/`. */
  readonly group: string;
  /** Package after `@`, if any. */
  readonly package: string | undefined;
  /** Option as written; `null` for a group listed without one. */
  readonly option: JsonValue;
}
