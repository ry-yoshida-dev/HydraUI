import type { InterpolationToken } from "@hydra-ui/core";
import type { ReactElement } from "react";

import type { InterpolationTokensProps } from "./InterpolationTokensProps.js";

/**
 * Interpolation drawn as its parts: literal text, references as links to the value they read, and resolver calls
 * around their arguments.
 *
 * @returns The tokens.
 */
export function InterpolationTokens({ tokens, index, onJump, labels }: InterpolationTokensProps): ReactElement {
  return (
    <>
      {tokens.map((token: InterpolationToken, position: number) => {
        switch (token.kind) {
          case "text":
            return <span key={position}>{token.text}</span>;
          case "reference": {
            const isResolved: boolean = index.fields.has(token.path) || index.sections.has(token.path);
            return (
              <button
                key={position}
                type="button"
                className="hui-reference"
                disabled={!isResolved}
                aria-label={labels.referenceTo(token.path)}
                data-tooltip={isResolved ? labels.referenceTo(token.path) : labels.unresolvedReference(token.path)}
                onClick={() => onJump(token.path)}
              >
                {token.expression}
              </button>
            );
          }
          case "resolver":
            return (
              <span key={position} className="hui-resolver" data-tooltip={labels.resolver(token.name)}>
                {"${"}
                <span className="hui-resolver-name">{token.name}</span>:
                <InterpolationTokens tokens={token.arguments} index={index} onJump={onJump} labels={labels} />
                {"}"}
              </span>
            );
          default: {
            const unreachable: never = token;
            throw new TypeError(`Unknown token: ${JSON.stringify(unreachable)}`);
          }
        }
      })}
    </>
  );
}
