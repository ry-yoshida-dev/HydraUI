/**
 * Key of a config group as Hydra writes its choices: the group path, and the package after `@` when the defaults list
 * places the group under another one.
 */
export interface GroupKey {
  /** Group path as written, such as `sink` or `/detector/neck`. */
  readonly group: string;
  /** Package after `@`, such as `output`; undefined without one. */
  readonly package: string | undefined;
}
