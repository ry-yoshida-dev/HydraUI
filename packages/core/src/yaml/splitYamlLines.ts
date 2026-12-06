import type { YamlLine } from "./YamlLine.js";
import { isInterpolation, isMissingValue } from "./untypedValues.js";
import { INFINITY_PATTERN, LOADED_BOOLEAN_PATTERN, NAN_PATTERN, NULL_PATTERN } from "./yamlScalars.js";
import type { YamlToken, YamlTokenKind } from "./YamlToken.js";

const KEY_PATTERN: RegExp = /^((?:"[^"]*"|'[^']*'|[^\s#'"\-[{][^:#]*?|-[^\s:#][^:#]*?)):(?=\s|$)/;
// Wider than the numbers typed into a form: written YAML may also hold underscores and the non-finite floats.
const NUMBER_PATTERN: RegExp = /^[-+]?(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/;
// A dash with the spaces after it, however many, or a dash ending the line.
const LIST_MARKER: RegExp = /^-(?:[ \t]+|$)/;
// Characters after which a quote starts a scalar: a flow collection's opening, separator or key indicator.
const SCALAR_STARTS: ReadonlySet<string> = new Set(["[", "{", ",", ":"]);

/**
 * Split a YAML text into lines of tokens with their nesting depth, for showing the file as it is written.
 *
 * This reads YAML only as far as display needs: keys, list markers, scalars and comments. Blank and comment-only
 * lines take the depth of the next line holding content, so indentation guides do not break around them.
 *
 * @param text - YAML text.
 * @returns One entry per line; a final line break does not add an empty line.
 */
export function splitYamlLines(text: string): readonly YamlLine[] {
  const rows: string[] = text.split(/\r?\n/);
  if (rows.length > 1 && rows.at(-1) === "") {
    rows.pop();
  }
  const levels: number[] = levelsOf(rows);
  return rows.map((row: string, index: number): YamlLine => ({
    number: index + 1,
    level: levels[index] ?? 0,
    tokens: tokenize(row.trimStart()),
  }));
}

function levelsOf(rows: readonly string[]): number[] {
  const levels: number[] = new Array<number>(rows.length).fill(0);
  const indents: number[] = [0];
  for (const [index, row] of rows.entries()) {
    if (!holdsContent(row)) {
      continue;
    }
    const indent: number = row.length - row.trimStart().length;
    while (indents.length > 1 && (indents.at(-1) ?? 0) > indent) {
      indents.pop();
    }
    if (indent > (indents.at(-1) ?? 0)) {
      indents.push(indent);
    }
    levels[index] = indents.length - 1;
  }
  let next: number = 0;
  for (let index = rows.length - 1; index >= 0; index--) {
    if (holdsContent(rows[index] ?? "")) {
      next = levels[index] ?? 0;
    } else {
      levels[index] = next;
    }
  }
  return levels;
}

/**
 * Whether a line holds content: neither blank nor only a comment.
 *
 * @param row - The line as written.
 * @returns True for a line with content.
 */
function holdsContent(row: string): boolean {
  const content: string = row.trimStart();
  return content !== "" && !content.startsWith("#");
}

function tokenize(content: string): readonly YamlToken[] {
  const tokens: YamlToken[] = [];
  let rest: string = content;
  for (let marker: RegExpExecArray | null = LIST_MARKER.exec(rest); marker !== null; marker = LIST_MARKER.exec(rest)) {
    tokens.push({ kind: "punctuation", text: marker[0] });
    rest = rest.slice(marker[0].length);
  }
  if (rest.startsWith("#")) {
    tokens.push({ kind: "comment", text: rest });
    return tokens;
  }
  const key: RegExpExecArray | null = KEY_PATTERN.exec(rest);
  if (key !== null) {
    tokens.push({ kind: "key", text: key[1] ?? "" }, { kind: "punctuation", text: ":" });
    rest = rest.slice(key[0].length);
  }
  const commentStart: number = findComment(rest);
  const body: string = commentStart < 0 ? rest : rest.slice(0, commentStart);
  const value: string = body.trim();
  const leading: string = body.slice(0, body.length - body.trimStart().length);
  const trailing: string = body.slice(leading.length + value.length);
  pushIfAny(tokens, "space", leading);
  pushIfAny(tokens, kindOf(value), value);
  pushIfAny(tokens, "space", trailing);
  if (commentStart >= 0) {
    tokens.push({ kind: "comment", text: rest.slice(commentStart) });
  }
  return tokens;
}

function findComment(text: string): number {
  let quote: string | undefined;
  // Last character outside quotes and whitespace; a quote opens a scalar only at its start, so `don't` stays plain.
  let previous: string | undefined;
  for (let index: number = 0; index < text.length; index++) {
    const character: string = text.charAt(index);
    if (quote !== undefined) {
      if ((quote === '"' && character === "\\") || (quote === "'" && character === "'" && text.charAt(index + 1) === "'")) {
        index++;
      } else if (character === quote) {
        quote = undefined;
        previous = character;
      }
    } else if ((character === '"' || character === "'") && (previous === undefined || SCALAR_STARTS.has(previous))) {
      quote = character;
    } else if (character === "#" && (index === 0 || /\s/.test(text.charAt(index - 1)))) {
      return index;
    } else if (!/\s/.test(character)) {
      previous = character;
    }
  }
  return -1;
}

function kindOf(value: string): YamlTokenKind {
  if (isInterpolation(value)) {
    return "interpolation";
  }
  if (isMissingValue(value)) {
    return "missing";
  }
  if (LOADED_BOOLEAN_PATTERN.test(value) || NULL_PATTERN.test(value)) {
    return "literal";
  }
  const isNumber: boolean = NUMBER_PATTERN.test(value) || INFINITY_PATTERN.test(value) || NAN_PATTERN.test(value);
  return isNumber ? "number" : "string";
}

function pushIfAny(tokens: YamlToken[], kind: YamlTokenKind, text: string): void {
  if (text !== "") {
    tokens.push({ kind, text });
  }
}
