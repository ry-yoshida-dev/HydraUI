import { labelSource, type SourceLabel } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { sourceCaption } from "@/domain/structure/sourceCaption.js";
import { passesFilter } from "@/domain/filter/passesFilter.js";
import type { SourceNodeProps } from "./SourceNodeProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Box of one loaded config: its directory above its file name, written as Hydra's `group@package` when its content goes
 * somewhere the directory does not say. A config that is not a file, such as a structured config, is drawn but cannot
 * be picked. Boxes are the items of the map's tree: only the one of `tabStop` is a stop of Tab.
 *
 * @returns The box.
 */
export function SourceNode(props: SourceNodeProps): ReactElement {
  const { source, selectedFile, onSelectFile, filter, roleOf, level, position, setSize, tabStop, onFocusConfig } = props;
  const labels: ExplorerLabels = useLabels();
  const label: SourceLabel = labelSource(source);
  const file: string | null = source.file;
  const caption: string = file === null ? labels.notAFile : sourceCaption(label);
  const isDisabled: boolean = file === null || onSelectFile === undefined;
  return (
    <button
      type="button"
      role="treeitem"
      className="hui-map-node"
      tabIndex={source.configPath === tabStop ? 0 : -1}
      aria-level={level}
      aria-posinset={position}
      aria-setsize={setSize}
      aria-expanded={source.children.length > 0 ? true : undefined}
      data-file={file !== null}
      data-config-path={source.configPath}
      data-dependency={roleOf(source.configPath)}
      data-filtered-out={!passesFilter(file ?? source.configPath, filter)}
      aria-selected={file !== null && file === selectedFile}
      // aria-disabled rather than disabled, so the box still shows its tooltip saying why.
      aria-disabled={isDisabled ? true : undefined}
      data-tooltip={file === null ? `${source.configPath}: ${labels.notAFileDescription}` : file}
      onFocus={() => onFocusConfig(source.configPath)}
      onClick={() => {
        if (file !== null && !isDisabled) {
          onSelectFile?.(file);
        }
      }}
    >
      {caption === "" ? null : <span className="hui-map-folder">{caption}</span>}
      <span className="hui-map-name">{label.name}</span>
    </button>
  );
}
