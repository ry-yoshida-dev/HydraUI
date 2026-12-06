/** Booleans as YAML 1.2 writes them. */
export const BOOLEAN_PATTERN: RegExp = /^(?:true|True|TRUE|false|False|FALSE)$/;

/**
 * Booleans as Hydra reads them: its loader follows PyYAML, which takes the YAML 1.1 forms `yes`, `no`, `on` and `off` as
 * well, but not YAML 1.1's single-letter `y` and `n`.
 */
export const LOADED_BOOLEAN_PATTERN: RegExp = /^(?:true|True|TRUE|false|False|FALSE|yes|Yes|YES|no|No|NO|on|On|ON|off|Off|OFF)$/;

/** Null as YAML 1.2 writes it. */
export const NULL_PATTERN: RegExp = /^(?:null|Null|NULL|~)$/;

/** Whole number in decimal, as YAML 1.2 reads an integer. */
export const INTEGER_PATTERN: RegExp = /^[-+]?\d+$/;

/** Decimal number, whole or not, with an optional exponent, as YAML 1.2 reads a finite float. */
export const FLOAT_PATTERN: RegExp = /^[-+]?(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][-+]?\d+)?$/;

/** Infinity as YAML 1.2 writes it, with an optional sign. */
export const INFINITY_PATTERN: RegExp = /^[-+]?\.(?:inf|Inf|INF)$/;

/** Not-a-number as YAML 1.2 writes it. */
export const NAN_PATTERN: RegExp = /^\.(?:nan|NaN|NAN)$/;

/**
 * Read a YAML boolean.
 *
 * @param text - Text without surrounding space.
 * @returns The boolean, or undefined if the text is none.
 */
export function readBoolean(text: string): boolean | undefined {
  return BOOLEAN_PATTERN.test(text) ? text.toLowerCase() === "true" : undefined;
}

/**
 * Read a scalar written in double or single quotes: a single quote inside single quotes is written as two, and double
 * quotes take JSON's escapes.
 *
 * @param text - Text without surrounding space.
 * @returns The string, or undefined if the text is not one quoted scalar.
 */
export function readQuoted(text: string): string | undefined {
  const quote: string = text.charAt(0);
  if ((quote !== '"' && quote !== "'") || text.length < 2 || !text.endsWith(quote)) {
    return undefined;
  }
  if (quote === "'") {
    const inner: string = text.slice(1, -1);
    return inner.replaceAll("''", "").includes("'") ? undefined : inner.replaceAll("''", "'");
  }
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "string" ? value : undefined;
  } catch {
    return undefined;
  }
}
