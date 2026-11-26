import type { JsonValue } from "./JsonValue.js";

/**
 * Structural equality of JSON values; object key order does not matter.
 *
 * @param left - First value.
 * @param right - Second value.
 * @returns Whether both values are the same.
 */
export function jsonEquals(left: JsonValue | undefined, right: JsonValue | undefined): boolean {
  if (left === right) {
    return true;
  }
  if (
    left === undefined ||
    right === undefined ||
    left === null ||
    right === null ||
    typeof left !== "object" ||
    typeof right !== "object"
  ) {
    return false;
  }
  if (isList(left) || isList(right)) {
    return (
      isList(left) &&
      isList(right) &&
      left.length === right.length &&
      left.every((item: JsonValue, index: number) => jsonEquals(item, right[index]))
    );
  }
  const leftKeys: readonly string[] = Object.keys(left);
  return (
    leftKeys.length === Object.keys(right).length &&
    leftKeys.every((key: string) => Object.hasOwn(right, key) && jsonEquals(left[key], right[key]))
  );
}

function isList(value: JsonValue): value is readonly JsonValue[] {
  return Array.isArray(value);
}
