import type { YamlToken } from "./YamlToken.js";

/**
 * One line of a YAML text, split for display.
 */
export interface YamlLine {
  /** Line number, from 1. */
  readonly number: number;
  /** Nesting depth from the indentation: 0 at the left margin, 1 inside the first block, and so on. */
  readonly level: number;
  /** Text after the indentation. */
  readonly tokens: readonly YamlToken[];
}
