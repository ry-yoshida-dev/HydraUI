import type { ConfigSource } from "@hydra-ui/core";
import type { ReactElement } from "react";

import type { SourceBranchProps } from "./SourceBranchProps.js";
import { SourceNode } from "./SourceNode.js";

/**
 * A loaded config with the configs its defaults list loads to its right, joined by lines.
 *
 * @returns The branch.
 */
export function SourceBranch(props: SourceBranchProps): ReactElement {
  const { source } = props;
  return (
    <div className="hui-map-branch">
      <SourceNode {...props} />
      {source.children.length === 0 ? null : (
        <div className="hui-map-children">
          {source.children.map((child: ConfigSource) => (
            <div key={child.configPath} className="hui-map-child">
              <SourceBranch {...props} source={child} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
