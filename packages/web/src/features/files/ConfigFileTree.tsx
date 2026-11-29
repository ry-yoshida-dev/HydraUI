import { buildFileTree, type ConfigFile, type FileTreeNode } from "@hydra-ui/core";
import { useCallback, useMemo, useState, type ReactElement } from "react";

import { passesFilter } from "@/domain/filter/findMatch.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import { PartStyles } from "@/theme/PartStyles.js";
import type { ConfigFileTreeProps } from "./ConfigFileTreeProps.js";
import { FileTreeBranch } from "./FileTreeBranch.js";

const NONE: ReadonlySet<string> = new Set();

/**
 * Tree of every YAML file in the config directory, folded by directory. Files and directories the current config uses
 * carry a filled dot and full contrast; the rest exist but are not used, and are dimmed with a hollow dot.
 *
 * @returns The tree.
 */
export function ConfigFileTree({
  files,
  selectedFile,
  onSelectFile,
  filter = "",
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileTreeProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const tree: readonly FileTreeNode[] = useMemo(
    () => buildFileTree(files.filter((file: ConfigFile) => passesFilter(file.path, filter))),
    [files, filter],
  );
  const isFiltered: boolean = filter.trim() !== "";
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(NONE);
  const onToggle = useCallback((path: string) => {
    setCollapsed((previous: ReadonlySet<string>) => {
      const next: Set<string> = new Set(previous);
      if (!next.delete(path)) {
        next.add(path);
      }
      return next;
    });
  }, []);
  return (
    <div
      className={["hui-part", "hui-file-tree", className].filter(Boolean).join(" ")}
      style={style}
      role="group"
      aria-label={labels.fileTree}
    >
      <PartStyles />
      <p className="hui-legend">
        <span className="hui-legend-item">
          <span className="hui-usage" data-in-use="true" aria-hidden="true" />
          {labels.inUse}
        </span>
        <span className="hui-legend-item">
          <span className="hui-usage" data-in-use="false" aria-hidden="true" />
          {labels.unused}
        </span>
      </p>
      {tree.length === 0 ? (
        <p className="hui-part-message">{isFiltered ? labels.noMatchingFiles(filter.trim()) : labels.noFiles}</p>
      ) : (
        <ul>
          {tree.map((entry: FileTreeNode) => (
            <FileTreeBranch
              key={entry.path}
              entry={entry}
              depth={0}
              selectedFile={selectedFile}
              onSelectFile={onSelectFile}
              collapsed={isFiltered ? NONE : collapsed}
              query={filter}
              onToggle={onToggle}
              labels={labels}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
