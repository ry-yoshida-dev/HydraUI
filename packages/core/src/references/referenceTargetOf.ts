import { parseGroupKey } from "../document/parseGroupKey.js";
import type { GroupKey } from "../document/GroupKey.js";
import { GLOBAL_PACKAGE, HERE_PACKAGE, NAME_PLACEHOLDER } from "./packageKeywords.js";
import { isGroupName } from "./readDefaultsEntry.js";
import type { ReferenceTarget } from "./ReferenceTarget.js";

/**
 * Where a reference of a defaults list places its config, read from its identity as Hydra does: `group` goes under the
 * group's path (`a/b` under `a.b`), `group@pkg.x` under `pkg.x`, `group@_here_` into the file's own level,
 * `group@_global_` into the top of the config and `group@_global_.x` under `x` from the top. `_name_` in a package
 * stands for the option.
 *
 * @param identity - Key of the entry without its `optional` or `override` keyword, such as `db@backup`.
 * @param option - Option chosen, for a package holding `_name_`; left as written when undefined.
 * @returns The level and the keys the config goes under.
 * @throws {@link RangeError} If the identity is not `group` or `group@package` with a group name and a package.
 */
export function referenceTargetOf(identity: string, option?: string): ReferenceTarget {
  const key: GroupKey = parseGroupKey(identity);
  if (!isGroupName(key.group) || key.package === "" || key.package?.includes("@") === true) {
    throw new RangeError(`${identity} is not a group with an optional package`);
  }
  return targetOf(key.group, key.package, option);
}

/**
 * Where a reference places its config, from its group and package already read.
 *
 * @param group - Group as written, such as `db` or `/detector/neck`.
 * @param packageName - Package after `@`, if any.
 * @param option - Option chosen, for a package holding `_name_`.
 * @returns The level and the keys the config goes under.
 */
export function targetOf(group: string, packageName: string | undefined, option: string | undefined): ReferenceTarget {
  const written: string = packageName ?? group.replace(/^\//, "").replaceAll("/", ".");
  const relative: string = written === HERE_PACKAGE ? "" : written;
  const placed: string = option === undefined ? relative : relative.replaceAll(NAME_PLACEHOLDER, option);
  // Hydra keeps what follows the last `_global_`, from the top of the config.
  const global: number = placed.lastIndexOf(GLOBAL_PACKAGE);
  return global < 0
    ? { base: "file", path: keysOf(placed) }
    : { base: "top", path: keysOf(placed.slice(global + GLOBAL_PACKAGE.length + 1)) };
}

function keysOf(dotted: string): readonly string[] {
  return dotted === "" ? [] : dotted.split(".");
}
