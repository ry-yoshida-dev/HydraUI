import { useMemo, type ReactElement } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import { explorerLabelsOf } from "../labels/explorerLabelsOf.js";
import { PartStyles } from "../styles/PartStyles.js";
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
  const slash: number = path === undefined ? -1 : path.lastIndexOf("/");
  return (
    <section className={["hui-part", "hui-file-view", className].filter(Boolean).join(" ")} style={style} aria-label={labels.fileText}>
      <PartStyles />
      {path === undefined ? null : (
        <header className="hui-file-header">
          <span className="hui-file-path" title={path}>
            <span className="hui-file-folder">{path.slice(0, slash + 1)}</span>
            <span className="hui-file-name">{path.slice(slash + 1)}</span>
          </span>
          {isInUse === false ? <span className="hui-file-badge">{labels.unused}</span> : null}
        </header>
      )}
      <div className="hui-file-body">{body(path, text, labels)}</div>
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
      return text.text === "" ? <p className="hui-part-message">{labels.emptyFile}</p> : <YamlLines text={text.text} label={path} />;
    default: {
      const unreachable: never = text;
      throw new TypeError(`Unknown file text: ${JSON.stringify(unreachable)}`);
    }
  }
}
