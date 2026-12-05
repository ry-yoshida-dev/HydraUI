import type { ReferenceTarget } from "./ReferenceTarget.js";

/**
 * Config a YAML file refers to with an entry `group: option` of its defaults list, or `group: [option, ...]` for a
 * reference selecting several options, which cannot be chosen anew.
 */
export type ConfigReference = ConfigReferenceBase &
  (
    | {
        /** Whether another option can be chosen: true for a reference selecting one option. */
        readonly isChoosable: true;
        /** Option chosen: the file name in the group's folder without `.yaml`. */
        readonly option: string;
      }
    | {
        readonly isChoosable: false;
        /** Options selected, in the order written. */
        readonly options: readonly string[];
      }
  );

/**
 * What every reference has.
 */
export interface ConfigReferenceBase {
  /** Key of the entry as written, such as `source`, `sink@output` or `optional tracker`. */
  readonly key: string;
  /**
   * Key without its `optional` or `override` keyword, such as `sink@output` or `tracker`: the reference's identity, by
   * which edits name it. `db` and `optional db` are one reference; `db` and `db@backup` are two.
   */
  readonly identity: string;
  /** Group as written, relative to the file's folder unless it starts with `/`, such as `sink` or `/detector/neck`. */
  readonly group: string;
  /**
   * Key the referenced config is placed at, as shown beside the file's other keys: the package if given, else the group;
   * the group for `_global_` and `_here_`, and `x` for `_global_.x`.
   */
  readonly name: string;
  /**
   * Where the config is placed: under keys from the file's level or from the top of the config. For a reference
   * selecting several options, a package holding `_name_` is left as written.
   */
  readonly target: ReferenceTarget;
}
