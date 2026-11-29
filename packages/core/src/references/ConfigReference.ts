/**
 * Config a YAML file refers to with an entry `group: option` of its defaults list.
 */
export interface ConfigReference {
  /** Key of the entry as written, such as `source`, `sink@output` or `optional tracker`. */
  readonly key: string;
  /** Group as written, relative to the file's folder unless it starts with `/`, such as `sink` or `/detector/neck`. */
  readonly group: string;
  /** Option chosen: the file name in the group's folder without `.yaml`. */
  readonly option: string;
  /** Key the referenced config is placed at, as shown beside the file's other keys: the package if given, else the group. */
  readonly name: string;
}
