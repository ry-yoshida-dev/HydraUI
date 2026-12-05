import { GLOBAL_PACKAGE, HERE_PACKAGE, NAME_PLACEHOLDER } from "./packageKeywords.js";
import type { ReferenceTarget } from "./ReferenceTarget.js";

/**
 * Where a reference of a defaults list places its config, from its group and package as Hydra reads them: `group` goes
 * under the group's path (`a/b` under `a.b`), `group@pkg.x` under `pkg.x`, `group@_here_` into the file's own level,
 * `group@_global_` into the top of the config and `group@_global_.x` under `x` from the top. `_name_` in a package
 * stands for the option.
 *
 * @param group - Group as written, such as `db` or `/detector/neck`.
 * @param packageName - Package after `@`, if any.
 * @param option - Option chosen, for a package holding `_name_`; left as written when undefined.
 * @returns The level and the keys the config goes under.
 */
export function referenceTargetOf(group: string, packageName: string | undefined, option: string | undefined): ReferenceTarget {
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
