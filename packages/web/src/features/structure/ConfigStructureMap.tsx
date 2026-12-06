import { linkDependencies, type ConfigSource, type DependencyLink } from "@hydra-ui/core";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { useNodeBoxes } from "@/behaviors/structure/useNodeBoxes.js";
import { useZoomPan } from "@/behaviors/structure/useZoomPan.js";
import { IconButton } from "@/components/IconButton.js";
import { PartRoot } from "@/components/PartRoot.js";
import { Toggle } from "@/components/Toggle.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { configPathsOf } from "@/domain/structure/configPathsOf.js";
import type { DependencyRole } from "@/domain/structure/DependencyRole.js";
import { dependencyRolesOf } from "@/domain/structure/dependencyRolesOf.js";
import { linkRoleOf } from "@/domain/structure/linkRoleOf.js";
import { sourceMoveOf } from "@/domain/structure/sourceMoveOf.js";
import { sourceTrailOf } from "@/domain/structure/sourceTrailOf.js";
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
 * The map zooms with the scroll wheel or a pinch and moves by dragging, or with Shift and the arrow keys, + and −. Tab
 * stops at one box, and the arrow keys move from box to box along the loads (see {@link sourceMoveOf}), the map
 * following the box with the focus. With dependencies on, an arrow runs from each config to every config it reads values from; those of the
 * chosen config stand out, in one color toward the configs it reads and in another from the configs reading it.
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
  const root = useRef<HTMLElement>(null);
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
  const [focusedConfig, setFocusedConfig] = useState<string | undefined>(undefined);
  // Box to give the focus once it is drawn, after a key moved to it.
  const focusRequest = useRef<string | undefined>(undefined);
  const isInMap = (configPath: string | undefined): configPath is string =>
    configPath !== undefined && sourceTrailOf(sources, configPath) !== undefined;
  const selectedConfig: string | undefined = [...selectedPaths][0];
  const tabStop: string = isInMap(focusedConfig) ? focusedConfig : isInMap(selectedConfig) ? selectedConfig : sources.configPath;
  useEffect(() => {
    const configPath: string | undefined = focusRequest.current;
    if (configPath === undefined) {
      return;
    }
    focusRequest.current = undefined;
    canvas.current?.querySelector<HTMLElement>(`[data-config-path="${CSS.escape(configPath)}"]`)?.focus();
  });
  const onTreeKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const next: string | undefined = sourceMoveOf(sources, tabStop, event.key);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    setFocusedConfig(next);
    focusRequest.current = next;
  };
  const nodeProps = { selectedFile, onSelectFile, filter, roleOf: roleOfConfig, tabStop, onFocusConfig: setFocusedConfig } as const;
  return (
    <PartRoot root={root} partClassName="hui-structure-map" className={className} style={style} labels={labels} resetKey={sources}>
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
            disabledReason={dependencies === undefined ? labels.dependenciesUnavailable : undefined}
          />
        </span>
      </div>
      <div
        ref={viewport}
        className="hui-map-viewport"
        role="group"
        aria-label={labels.mapViewport}
        data-dragging={isDragging}
        {...handlers}
      >
        <div ref={canvas} className="hui-map-canvas" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
          <DependencyLinks links={links} boxes={boxes} roleOf={roleOfLink} />
          <div className="hui-map-tree" role="tree" aria-label={labels.structureMap} onKeyDown={onTreeKeyDown}>
            <SourceNode source={sources} level={1} position={1} setSize={1} {...nodeProps} />
            {sources.children.length === 0 ? null : (
              <div className="hui-map-children hui-map-top">
                {sources.children.map((child: ConfigSource, index: number) => (
                  <div key={child.configPath} className="hui-map-child">
                    <SourceBranch source={child} level={2} position={index + 1} setSize={sources.children.length} {...nodeProps} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PartRoot>
  );
}
