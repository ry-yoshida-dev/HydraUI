import type { InterpolationToken } from "./InterpolationToken.js";

const SELECT_RESOLVER: string = "oc.select";
const BRACKET: RegExp = /\[\s*['"]?([^\]'"]*?)['"]?\s*\]/g;

/**
 * Split an interpolation expression into text, references and resolver calls, resolving relative references against
 * the field holding the expression the way OmegaConf does: one leading dot is the field's own section, each further
 * dot one section up.
 *
 * @param expression - Expression as written in the config.
 * @param fieldPath - Dotted path of the field holding it.
 * @returns The tokens in order.
 */
export function parseInterpolation(expression: string, fieldPath: string): readonly InterpolationToken[] {
  const section: readonly string[] = fieldPath.split(".").slice(0, -1);
  return new Parser(expression, section).tokens(expression.length);
}

/**
 * Absolute paths an expression refers to, including the key `oc.select` falls back from.
 *
 * @param expression - Expression as written in the config.
 * @param fieldPath - Dotted path of the field holding it.
 * @returns Referenced paths without duplicates.
 */
export function listReferencedPaths(expression: string, fieldPath: string): readonly string[] {
  const paths: Set<string> = new Set();
  const visit = (tokens: readonly InterpolationToken[]): void => {
    for (const token of tokens) {
      if (token.kind === "reference") {
        paths.add(token.path);
      } else if (token.kind === "resolver") {
        visit(token.arguments);
      }
    }
  };
  visit(parseInterpolation(expression, fieldPath));
  return [...paths];
}

class Parser {
  private position: number = 0;

  constructor(
    private readonly source: string,
    private readonly section: readonly string[],
  ) {}

  tokens(end: number): InterpolationToken[] {
    const tokens: InterpolationToken[] = [];
    let text: string = "";
    while (this.position < end) {
      if (this.source.startsWith("${", this.position)) {
        const close: number = this.matchingBrace(this.position + 1);
        if (close === -1) {
          text += this.source.slice(this.position, end);
          this.position = end;
          break;
        }
        if (text !== "") {
          tokens.push({ kind: "text", text });
          text = "";
        }
        tokens.push(this.interpolation(this.position + 2, close));
        this.position = close + 1;
      } else {
        text += this.source[this.position] ?? "";
        this.position += 1;
      }
    }
    if (text !== "") {
      tokens.push({ kind: "text", text });
    }
    return tokens;
  }

  private interpolation(start: number, close: number): InterpolationToken {
    const body: string = this.source.slice(start, close);
    const colon: number = this.topLevelColon(start, close);
    if (colon === -1) {
      return { kind: "reference", expression: `\${${body}}`, path: this.absolute(body.trim()) };
    }
    const name: string = this.source.slice(start, colon).trim();
    this.position = colon + 1;
    const argumentTokens: InterpolationToken[] = this.tokens(close);
    return { kind: "resolver", name, arguments: name === SELECT_RESOLVER ? this.selectKey(argumentTokens) : argumentTokens };
  }

  // The first argument of oc.select is a key, written without ${}.
  private selectKey(tokens: InterpolationToken[]): InterpolationToken[] {
    const first: InterpolationToken | undefined = tokens[0];
    if (first?.kind !== "text") {
      return tokens;
    }
    const comma: number = first.text.indexOf(",");
    const key: string = (comma === -1 ? first.text : first.text.slice(0, comma)).trim();
    const rest: string = comma === -1 ? "" : first.text.slice(comma);
    const reference: InterpolationToken = { kind: "reference", expression: key, path: this.absolute(key) };
    return [reference, ...(rest === "" ? [] : [{ kind: "text", text: rest } as const]), ...tokens.slice(1)];
  }

  private absolute(key: string): string {
    // `[name]` and `['name']` step into a key as `.name` does; list indices stop at the list, which is what is shown.
    const withoutIndices: string = key.replace(BRACKET, (_: string, inner: string) => (/^\d+$/.test(inner) ? "" : `.${inner}`));
    const dots: number = /^\.*/.exec(withoutIndices)?.[0].length ?? 0;
    const rest: string = withoutIndices.slice(dots);
    if (dots === 0) {
      return rest;
    }
    const base: readonly string[] = this.section.slice(0, Math.max(0, this.section.length - (dots - 1)));
    return [...base, ...(rest === "" ? [] : [rest])].join(".");
  }

  private matchingBrace(open: number): number {
    let depth: number = 0;
    for (let index: number = open; index < this.source.length; index += 1) {
      const character: string | undefined = this.source[index];
      if (character === "{") {
        depth += 1;
      } else if (character === "}") {
        depth -= 1;
        if (depth === 0) {
          return index;
        }
      }
    }
    return -1;
  }

  private topLevelColon(start: number, end: number): number {
    let depth: number = 0;
    for (let index: number = start; index < end; index += 1) {
      const character: string | undefined = this.source[index];
      if (character === "{") {
        depth += 1;
      } else if (character === "}") {
        depth -= 1;
      } else if (character === ":" && depth === 0) {
        return index;
      }
    }
    return -1;
  }
}
