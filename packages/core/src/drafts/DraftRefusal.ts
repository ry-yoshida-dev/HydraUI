/**
 * Why a draft refuses a change.
 *
 * - `not-a-mapping`: the top of the file is not a mapping of keys.
 * - `missing-key`: no key, or no mapping, is at the path given.
 * - `holds-keys`: a value is given to a key holding keys.
 * - `defaults-key`: the `defaults` key is changed as a key, not reference by reference.
 * - `defaults-not-a-list`: a reference is changed in a file whose `defaults` key holds neither a list nor nothing.
 * - `not-finite`: a value holds a number that is not finite.
 * - `wrong-type`: a value is not of its type.
 * - `invalid-key`: a new key, or the key of a new reference, cannot be written or is taken.
 * - `invalid-group`: a group cannot be written as one.
 * - `missing-option`: no option is given.
 * - `missing-reference`: the defaults list has no such reference.
 * - `not-choosable`: another option is chosen for a reference selecting several.
 * - `duplicate-reference`: the file already has a reference of the same identity.
 * - `outside-edit-scope`: keys or references are added or removed in a file whose edit scope is `values`.
 */
export type DraftRefusalReason =
  | "not-a-mapping"
  | "missing-key"
  | "holds-keys"
  | "defaults-key"
  | "defaults-not-a-list"
  | "not-finite"
  | "wrong-type"
  | "invalid-key"
  | "invalid-group"
  | "missing-option"
  | "missing-reference"
  | "not-choosable"
  | "duplicate-reference"
  | "outside-edit-scope";

/**
 * Thrown when a draft refuses a change its keys cannot take, as opposed to a fault of the program; its message says
 * why in words a user can read.
 */
export class DraftRefusal extends Error {
  override readonly name: string = "DraftRefusal";

  /**
   * @param reason - Why the change is refused.
   * @param message - The same, in words.
   */
  constructor(
    readonly reason: DraftRefusalReason,
    message: string,
  ) {
    super(message);
  }
}
