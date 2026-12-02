/**
 * Order of names and paths by UTF-16 code units, the order the server sorts paths in, so that every list of files and
 * folders reads the same whatever the locale.
 *
 * @param left - First name.
 * @param right - Second name.
 * @returns Negative, zero or positive, as `Array.prototype.sort` expects.
 */
export function compareNames(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}
