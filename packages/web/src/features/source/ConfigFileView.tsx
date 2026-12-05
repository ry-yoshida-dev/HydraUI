import { useMemo, useRef, type ReactElement } from "react";

import { TooltipLayer } from "@/components/TooltipLayer.js";

import type { FilePathParts } from "@/domain/files/FilePathParts.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { PartStyles } from "@/theme/PartStyles.js";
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
    <section
      ref={root}
      className={["hui-part", "hui-file-view", className].filter(Boolean).join(" ")}
      style={style}
      aria-label={labels.fileText}
    >
      <PartStyles />
      {path === undefined || parts === undefined ? null : (
        <header className="hui-file-header">
          <span className="hui-file-path" data-tooltip={path}>
            <span className="hui-file-folder">{parts.folder}</span>
            <span className="hui-file-name">{parts.name}</span>
          </span>
          {isInUse === false ? <span className="hui-file-badge">{labels.unused}</span> : null}
        </header>
      )}
      <div className="hui-file-body">{body(path, text, labels)}</div>
      <TooltipLayer scope={root} />
    </section>
  );
}

function body(path: string | undefined, text: ConfigFileViewProps["text"], labels: ExplorerLabels): ReactElement {
  if (path === undefined) {
    return <p className="hui-part-message">{labels.noFileChosen}</p>;
  }
  switch (text.kind) {
    case "idle":
    case "loading":
      return (
        <p className="hui-part-message" role="status">
          {labels.loadingFile}
        </p>
      );
    case "failed":
      return (
        <p className="hui-part-message" data-tone="danger" role="alert">
          {labels.readFailed(text.message)}
        </p>
      );
    case "loaded":
      return text.value === "" ? <p className="hui-part-message">{labels.emptyFile}</p> : <YamlLines text={text.value} label={path} />;
    default: {
      const unreachable: never = text;
      throw new TypeError(`Unknown file text: ${JSON.stringify(unreachable)}`);
    }
  }
}
