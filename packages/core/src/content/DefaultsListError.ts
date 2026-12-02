/**
 * Thrown when a reference is changed in a file whose `defaults` key does not hold a list, so it has no references to
 * change.
 */
export class DefaultsListError extends Error {
  override readonly name: string = "DefaultsListError";
}
