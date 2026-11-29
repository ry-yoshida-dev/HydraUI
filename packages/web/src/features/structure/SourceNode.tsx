import { labelSource, type SourceLabel } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { sourceCaption } from "@/domain/structure/sourceCaption.js";
import { passesFilter } from "@/domain/filter/findMatch.js";
import type { SourceNodeProps } from "./SourceNodeProps.js";

/**
 * Box of one loaded config: its directory above its file name, written as Hydra's `group@package` when its content goes
 * somewhere the directory does not say. A config that is not a file, such as a structured config, is drawn but cannot
 * be picked.
 *
 * @returns The box.
 */
export function SourceNode({ source, selectedFile, onSelectFile, filter, labels, roleOf }: SourceNodeProps): ReactElement {
  const label: SourceLabel = labelSource(source);
  const file: string | null = source.file;
  const caption: string = file === null ? labels.notAFile : sourceCaption(label);
  return (
    <button
      type="button"
      className="hui-map-node"
      data-file={file !== null}
      data-config-path={source.configPath}
      data-dependency={roleOf(source.configPath)}
      data-filtered-out={!passesFilter(file ?? source.configPath, filter)}
      aria-current={file !== null && file === selectedFile}
      disabled={file === null || onSelectFile === undefined}
      title={file === null ? `${source.configPath}: ${labels.notAFileDescription}` : file}
      onClick={() => {
        if (file !== null) {
          onSelectFile?.(file);
        }
      }}
    >
      {caption === "" ? null : <span className="hui-map-folder">{caption}</span>}
      <span className="hui-map-name">{label.name}</span>
    </button>
  );
}
