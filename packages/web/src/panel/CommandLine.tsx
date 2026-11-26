import type { CommandLineOverride } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import type { CommandLineProps } from "./CommandLineProps.js";

/**
 * The command reproducing the draft from the defaults on one line that scrolls sideways, each override marked by what
 * it does to the defaults list.
 *
 * @returns The command line.
 */
export function CommandLine({ overrides, onCopy, labels }: CommandLineProps): ReactElement {
  return (
    <div className="hui-command">
      <code className="hui-command-text" data-tooltip={labels.commandLineDescription}>
        <span className="hui-prompt">$</span> {labels.command}
        {overrides.map((override: CommandLineOverride) => (
          <span key={override.text}>
            {" "}
            <span className="hui-override" data-operation={override.operation} data-tooltip={labels.overrideOperations[override.operation]}>
              {override.text}
            </span>
          </span>
        ))}
      </code>
      <IconButton icon="copy" isSmall label={labels.copyCommand} onClick={onCopy} />
    </div>
  );
}
