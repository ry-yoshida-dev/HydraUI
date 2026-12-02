import type { ValueType } from "../document/ValueType.js";

/**
 * Step a number the way arrow keys do: integers by 1, floats by a tenth of their order of magnitude, so that 0.001
 * moves by 0.0001 and 30.0 by 1.
 *
 * @param value - Current value.
 * @param direction - 1 to increase, -1 to decrease.
 * @param type - Field type; only `integer` steps by whole numbers.
 * @param isCoarse - Step ten times further, as with Shift held.
 * @returns The stepped value, rounded to hide floating point noise.
 * @throws {@link RangeError} If the value is not finite.
 */
export function stepNumber(value: number, direction: 1 | -1, type: ValueType, isCoarse: boolean): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Only finite numbers can be stepped, given: ${value}`);
  }
  const scale: number = isCoarse ? 10 : 1;
  if (type === "integer" && Number.isInteger(value)) {
    return value + direction * scale;
  }
  const magnitude: number = value === 0 ? 0 : Math.floor(Math.log10(Math.abs(value)));
  const step: number = 10 ** (value === 0 ? -1 : magnitude - 1);
  return Number((value + direction * step * scale).toPrecision(12));
}
