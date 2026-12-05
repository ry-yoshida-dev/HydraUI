import { checkKey } from "../content/checkKey.js";
import { GLOBAL_PACKAGE, HERE_PACKAGE } from "./packageKeywords.js";
import type { ReferenceDestination } from "./ReferenceDestination.js";
import type { ReferenceKeyProblem } from "./ReferenceKeyProblem.js";

// A package with dots or brackets would place the config deeper than one key, and `@` or space cannot be written in it.
const PACKAGE_REFUSED: RegExp = /[@\s]/;

/**
 * Identity of a new reference, the key its entry is written with: the group alone when the config goes under the
 * group's own name, else `group@package`.
 *
 * @param group - Group, relative to the file's folder.
 * @param destination - Where the config goes.
 * @returns The identity, such as `db`, `db@source` or `db@_here_`.
 */
export function referenceIdentityOf(group: string, destination: ReferenceDestination): string {
  switch (destination.kind) {
    case "key":
      return destination.key === group ? group : `${group}@${destination.key}`;
    case "here":
      return `${group}@${HERE_PACKAGE}`;
    case "global":
      return `${group}@${GLOBAL_PACKAGE}`;
    default: {
      const unreachable: never = destination;
      throw new TypeError(`Unknown reference destination: ${JSON.stringify(unreachable)}`);
    }
  }
}

/**
 * Check a key before a new reference places its config under it: it must be one {@link checkKey} accepts and a package
 * can hold, neither `_here_` nor `_global_`, and no name the file uses already.
 *
 * @param key - Key as typed.
 * @param takenNames - Names the file already uses, such as a draft's `takenNames`.
 * @returns What is wrong with the key, or undefined if a reference can take it.
 */
export function checkReferenceKey(key: string, takenNames: ReadonlySet<string>): ReferenceKeyProblem | undefined {
  return checkKey<ReferenceKeyProblem>(key, [
    (candidate: string) => (PACKAGE_REFUSED.test(candidate) ? "invalid" : undefined),
    (candidate: string) => (candidate === HERE_PACKAGE || candidate === GLOBAL_PACKAGE ? "reserved" : undefined),
    (candidate: string) => (takenNames.has(candidate) ? "duplicate" : undefined),
  ]);
}
