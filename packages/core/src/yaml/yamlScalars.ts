/** Booleans as YAML 1.2 writes them. */
export const BOOLEAN_PATTERN: RegExp = /^(?:true|True|TRUE|false|False|FALSE)$/;

/** Null as YAML 1.2 writes it. */
export const NULL_PATTERN: RegExp = /^(?:null|Null|NULL|~)$/;

/** Whole number in decimal, as YAML 1.2 reads an integer. */
export const INTEGER_PATTERN: RegExp = /^[-+]?\d+$/;

/** Decimal number, whole or not, with an optional exponent, as YAML 1.2 reads a finite float. */
export const FLOAT_PATTERN: RegExp = /^[-+]?(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][-+]?\d+)?$/;

/**
 * Read a YAML boolean.
 *
 * @param text - Text without surrounding space.
 * @returns The boolean, or undefined if the text is none.
 */
export function readBoolean(text: string): boolean | undefined {
  return BOOLEAN_PATTERN.test(text) ? text.toLowerCase() === "true" : undefined;
}
