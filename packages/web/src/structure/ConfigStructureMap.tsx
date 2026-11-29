import { linkDependencies, type ConfigSource, type DependencyLink } from "@hydra-ui/core";
import { useCallback, useMemo, useRef, useState, type ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import { Toggle } from "../controls/Toggle.js";
import { useNodeBoxes } from "../hooks/useNodeBoxes.js";
import { useZoomPan } from "../hooks/useZoomPan.js";
import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import { explorerLabelsOf } from "../labels/explorerLabelsOf.js";
import { PartStyles } from "../styles/PartStyles.js";
import type { ConfigStructureMapProps } from "./ConfigStructureMapProps.js";
import { DependencyLinks } from "./DependencyLinks.js";
import type { DependencyRole } from "./DependencyRole.js";
import { SourceBranch } from "./SourceBranch.js";
import { SourceNode } from "./SourceNode.js";

const ZOOM_STEP = 1.25;
const NO_LINKS: readonly DependencyLink[] = [];

/**
 * Map of the configs a composition loads: the primary config on top, and below it each config its defaults list loads,
 * with the configs those load in turn to their right. Only files in use appear; picking one tells its path.
 *
 * The map zooms with the scroll wheel or a pinch and moves by dragging. With dependencies on, an arrow runs from each
 * config to every config it reads values from; those of the chosen config stand out, in one color toward the configs
 * it reads and in another from the configs reading it.
 *
 * @returns The map.
 */
export function ConfigStructureMap({
  sources,
  dependencies,
  defaultShowsDependencies = true,
  selectedFile,
  onSelectFile,
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigStructureMapProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const [showsDependencies, setShowsDependencies] = useState<boolean>(defaultShowsDependencies);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const { view, isDragging, zoomBy, fit, handlers } = useZoomPan(viewport);
  const boxes = useNodeBoxes(canvas, sources);

  const links: readonly DependencyLink[] = useMemo(
    () => (showsDependencies && dependencies !== undefined ? linkDependencies(dependencies) : NO_LINKS),
    [showsDependencies, dependencies],
  );
  const selectedPaths: ReadonlySet<string> = useMemo(() => configPathsOf(sources, selectedFile), [sources, selectedFile]);
  const roles: ReadonlyMap<string, DependencyRole> = useMemo(() => {
    const found = new Map<string, DependencyRole>();
    for (const link of links) {
      if (selectedPaths.has(link.configPath) && !selectedPaths.has(link.targetConfigPath)) {
        found.set(link.targetConfigPath, "uses");
      } else if (selectedPaths.has(link.targetConfigPath) && !selectedPaths.has(link.configPath) && !found.has(link.configPath)) {
        found.set(link.configPath, "usedBy");
      }
    }
    return found;
  }, [links, selectedPaths]);
  const roleOfConfig = useCallback((configPath: string) => roles.get(configPath), [roles]);
  const roleOfLink = useCallback(
    (link: DependencyLink): DependencyRole | undefined =>
      selectedPaths.has(link.configPath) ? "uses" : selectedPaths.has(link.targetConfigPath) ? "usedBy" : undefined,
    [selectedPaths],
  );
  const fitMap = useCallback(() => {
    const element: HTMLDivElement | null = canvas.current;
    if (element !== null) {
      fit(element.offsetWidth, element.offsetHeight);
    }
  }, [fit]);

  const nodeProps = { selectedFile, onSelectFile, labels, roleOf: roleOfConfig } as const;
  return (
    <div
      className={["hui-part", "hui-structure-map", className].filter(Boolean).join(" ")}
      style={style}
      role="group"
      aria-label={labels.structureMap}
    >
      <PartStyles />
      <div className="hui-map-toolbar">
        <IconButton icon="minus" label={labels.zoomOut} onClick={() => zoomBy(1 / ZOOM_STEP)} isSmall />
        <span className="hui-map-zoom" aria-label={labels.zoomLevel}>
          {Math.round(view.scale * 100)}%
        </span>
        <IconButton icon="plus" label={labels.zoomIn} onClick={() => zoomBy(ZOOM_STEP)} isSmall />
        <IconButton icon="fit" label={labels.fitMap} onClick={fitMap} isSmall />
        <span className="hui-map-toolbar-end">
          <Toggle
            isOn={showsDependencies && dependencies !== undefined}
            onChange={setShowsDependencies}
            text={labels.dependencies}
            label={labels.dependencies}
            tooltip={labels.dependenciesDescription}
            isDisabled={dependencies === undefined}
          />
        </span>
      </div>
      <div ref={viewport} className="hui-map-viewport" data-dragging={isDragging} {...handlers}>
        <div ref={canvas} className="hui-map-canvas" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
          <DependencyLinks links={links} boxes={boxes} roleOf={roleOfLink} />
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
      </div>
    </div>
  );
}

function configPathsOf(source: ConfigSource, file: string | undefined): ReadonlySet<string> {
  const found = new Set<string>();
  if (file === undefined) {
    return found;
  }
  const visit = (node: ConfigSource): void => {
    if (node.file === file) {
      found.add(node.configPath);
    }
    node.children.forEach(visit);
  };
  visit(source);
  return found;
}
