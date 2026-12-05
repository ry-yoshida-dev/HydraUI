import { linkDependencies, type ConfigSource, type DependencyLink } from "@hydra-ui/core";
import { useCallback, useMemo, useRef, useState, type ReactElement } from "react";

import { useNodeBoxes } from "@/behaviors/structure/useNodeBoxes.js";
import { useZoomPan } from "@/behaviors/structure/useZoomPan.js";
import { IconButton } from "@/components/IconButton.js";
import { Toggle } from "@/components/Toggle.js";
import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { configPathsOf } from "@/domain/structure/configPathsOf.js";
import type { DependencyRole } from "@/domain/structure/DependencyRole.js";
import { dependencyRolesOf } from "@/domain/structure/dependencyRolesOf.js";
import { linkRoleOf } from "@/domain/structure/linkRoleOf.js";
import { LabelsContext } from "@/state/LabelsContext.js";
import { PartStyles } from "@/theme/PartStyles.js";
import type { ConfigStructureMapProps } from "./ConfigStructureMapProps.js";
import { DependencyLinks } from "./DependencyLinks.js";
import { SourceBranch } from "./SourceBranch.js";
import { SourceNode } from "./SourceNode.js";

const ZOOM_STEP = 1.25;
const NO_LINKS: readonly DependencyLink[] = [];

/**
 * Map of the configs a composition loads: the primary config on top, and below it each config its defaults list loads,
 * with the configs those load in turn to their right. Only files in use appear; picking one tells its path.
 *
 * The map zooms with the scroll wheel or a pinch and moves by dragging; focused, it moves with the arrow keys and zooms
 * with + and −. With dependencies on, an arrow runs from each
 * config to every config it reads values from; those of the chosen config stand out, in one color toward the configs
 * it reads and in another from the configs reading it.
 *
 * @returns The map.
 */
export function ConfigStructureMap({
  sources,
  dependencies,
  shouldInitiallyShowDependencies = true,
  selectedFile,
  onSelectFile,
  filter = "",
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigStructureMapProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const [isShowingDependencies, setIsShowingDependencies] = useState<boolean>(shouldInitiallyShowDependencies);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const { view, isDragging, zoomBy, fit, handlers } = useZoomPan(viewport, canvas);
  const boxes = useNodeBoxes(canvas, sources);

  const links: readonly DependencyLink[] = useMemo(
    () => (isShowingDependencies && dependencies !== undefined ? linkDependencies(dependencies) : NO_LINKS),
    [isShowingDependencies, dependencies],
  );
  const selectedPaths: ReadonlySet<string> = useMemo(() => configPathsOf(sources, selectedFile), [sources, selectedFile]);
  const roles: ReadonlyMap<string, DependencyRole> = useMemo(() => dependencyRolesOf(links, selectedPaths), [links, selectedPaths]);
  const roleOfConfig = useCallback((configPath: string) => roles.get(configPath), [roles]);
  const roleOfLink = useCallback((link: DependencyLink) => linkRoleOf(link, selectedPaths), [selectedPaths]);
  const nodeProps = { selectedFile, onSelectFile, filter, roleOf: roleOfConfig } as const;
  return (
    <LabelsContext value={labels}>
      <div
        ref={root}
        className={["hui-part", "hui-structure-map", className].filter(Boolean).join(" ")}
        style={style}
        role="group"
        aria-label={labels.structureMap}
      >
        <PartStyles />
        <div className="hui-map-toolbar">
          <IconButton icon="minus" label={labels.zoomOut} onClick={() => zoomBy(1 / ZOOM_STEP)} isSmall />
          <span className="hui-map-zoom" role="status" data-tooltip={labels.zoomLevel}>
            <span className="hui-visually-hidden">{labels.zoomLevel} </span>
            {Math.round(view.scale * 100)}%
          </span>
          <IconButton icon="plus" label={labels.zoomIn} onClick={() => zoomBy(ZOOM_STEP)} isSmall />
          <IconButton icon="fit" label={labels.fitMap} onClick={fit} isSmall />
          <span className="hui-map-toolbar-end">
            <Toggle
              isOn={isShowingDependencies && dependencies !== undefined}
              onChange={setIsShowingDependencies}
              text={labels.dependencies}
              label={labels.dependencies}
              tooltip={labels.dependenciesDescription}
              isDisabled={dependencies === undefined}
            />
          </span>
        </div>
        <div
          ref={viewport}
          className="hui-map-viewport"
          role="group"
          tabIndex={0}
          aria-label={labels.mapViewport}
          data-dragging={isDragging}
          {...handlers}
        >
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
        <TooltipLayer scope={root} />
      </div>
    </LabelsContext>
  );
}
