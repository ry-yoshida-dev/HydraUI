/**
 * Kinds of text a YAML line is made of, as far as display needs to tell them apart.
 */
export const YAML_TOKEN_KINDS = [
  "key",
  "punctuation",
  "string",
  "number",
  "literal",
  "interpolation",
  "missing",
  "comment",
  "space",
] as const;

/**
 * Kind of a {@link YamlToken}: `literal` is a boolean or null, `missing` is Hydra's `???`, `space` is whitespace.
 */
export type YamlTokenKind = (typeof YAML_TOKEN_KINDS)[number];

/**
 * Piece of a YAML line; the tokens of a line put together give its text without the indentation.
 */
export interface YamlToken {
  readonly kind: YamlTokenKind;
  readonly text: string;
}
