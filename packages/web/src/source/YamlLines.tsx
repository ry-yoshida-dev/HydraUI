import { splitYamlLines, type YamlLine, type YamlToken, type YamlTokenKind } from "@hydra-ui/core";
import { useMemo, type ReactElement } from "react";

import type { YamlLinesProps } from "./YamlLinesProps.js";

const TOKEN_CLASSES: Readonly<Record<YamlTokenKind, string | undefined>> = {
  key: "hui-yaml-key",
  punctuation: "hui-yaml-punctuation",
  string: "hui-yaml-string",
  number: "hui-yaml-number-value",
  literal: "hui-yaml-literal",
  interpolation: "hui-yaml-interpolation",
  missing: "hui-yaml-missing",
  comment: "hui-yaml-comment",
  space: undefined,
};

/**
 * YAML text as it is written, with line numbers, a guide for each level of nesting and colors by kind of token.
 *
 * @returns The text.
 */
export function YamlLines({ text, label }: YamlLinesProps): ReactElement {
  const lines: readonly YamlLine[] = useMemo(() => splitYamlLines(text), [text]);
  return (
    <pre className="hui-yaml" aria-label={label}>
      {lines.map((line: YamlLine) => (
        <div key={line.number} className="hui-yaml-line">
          <span className="hui-yaml-number" aria-hidden="true">
            {line.number}
          </span>
          {Array.from({ length: line.level }, (_: unknown, index: number) => (
            <span key={index} className="hui-yaml-guide" aria-hidden="true" />
          ))}
          <code className="hui-yaml-text">
            {line.tokens.map((token: YamlToken, index: number) => (
              <span key={index} className={TOKEN_CLASSES[token.kind]}>
                {token.text}
              </span>
            ))}
          </code>
        </div>
      ))}
    </pre>
  );
}
