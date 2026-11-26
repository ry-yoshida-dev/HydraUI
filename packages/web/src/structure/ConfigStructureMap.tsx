import type { ConfigSource } from "@hydra-ui/core";
import { useMemo, type ReactElement } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import { explorerLabelsOf } from "../labels/explorerLabelsOf.js";
import { PartStyles } from "../styles/PartStyles.js";
import type { ConfigStructureMapProps } from "./ConfigStructureMapProps.js";
import { SourceBranch } from "./SourceBranch.js";
import { SourceNode } from "./SourceNode.js";

/**
 * Map of the configs a composition loads: the primary config on top, and below it each config its defaults list loads,
 * with the configs those load in turn to their right. Only files in use appear; picking one tells its path.
 *
 * @returns The map.
 */
export function ConfigStructureMap({
  sources,
  selectedFile,
  onSelectFile,
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigStructureMapProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const nodeProps = { selectedFile, onSelectFile, labels } as const;
  return (
    <div
      className={["hui-part", "hui-structure-map", className].filter(Boolean).join(" ")}
      style={style}
      role="group"
      aria-label={labels.structureMap}
    >
      <PartStyles />
      <div className="hui-map-tree">
        <SourceNode source={sources} {...nodeProps} />
        {sources.children.length === 0 ? null : (
          <div className="hui-map-children hui-map-top">
            {sources.children.map((child: ConfigSource) => (
              <div key={child.configPath} className="hui-map-child">
                <SourceBranch source={child} {...nodeProps} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
