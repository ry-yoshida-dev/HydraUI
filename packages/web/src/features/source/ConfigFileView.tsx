import { useMemo, useRef, type ReactElement } from "react";

import { PartRoot } from "@/components/PartRoot.js";
import { ReadProgressView } from "@/components/ReadProgressView.js";
import type { FilePathParts } from "@/domain/files/FilePathParts.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import type { ConfigFileViewProps } from "./ConfigFileViewProps.js";
import { YamlLines } from "./YamlLines.js";

/**
 * One config file as it is written: its path, whether the current config uses it, and its YAML.
 *
 * @returns The view.
 */
export function ConfigFileView({
  path,
  text,
  isInUse,
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileViewProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const root = useRef<HTMLElement>(null);
  const parts: FilePathParts | undefined = path === undefined ? undefined : splitFilePath(path);
  return (
    <PartRoot
      root={root}
      partClassName="hui-file-view"
      className={className}
      style={style}
      labels={labels}
      resetKey={text}
      label={labels.fileText}
    >
      {path === undefined || parts === undefined ? null : (
        <header className="hui-file-header">
          <span className="hui-file-path" data-tooltip={path}>
            <span className="hui-file-folder">{parts.folder}</span>
            <span className="hui-file-name">{parts.name}</span>
          </span>
          {isInUse === false ? <span className="hui-file-badge">{labels.unused}</span> : null}
        </header>
      )}
      <div className="hui-file-body">
        {path === undefined ? (
          <p className="hui-part-message">{labels.noFileChosen}</p>
        ) : (
          <ReadProgressView progress={text} loadingText={labels.loadingFile} failedText={labels.readFailed} className="hui-part-message">
            {(value: string) =>
              value === "" ? <p className="hui-part-message">{labels.emptyFile}</p> : <YamlLines text={value} label={path} />
            }
          </ReadProgressView>
        )}
      </div>
    </PartRoot>
  );
}
