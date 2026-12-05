/**
 * Kind of a {@link YamlToken}, as far as display needs to tell them apart: `literal` is a boolean or null, `missing` is
 * Hydra's `???`, `space` is whitespace.
 */
export type YamlTokenKind = "key" | "punctuation" | "string" | "number" | "literal" | "interpolation" | "missing" | "comment" | "space";

/**
 * Piece of a YAML line; the tokens of a line put together give its text without the indentation.
 */
export interface YamlToken {
  readonly kind: YamlTokenKind;
  readonly text: string;
}
