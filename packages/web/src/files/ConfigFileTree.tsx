import { buildFileTree, type FileTreeNode } from "@hydra-ui/core";
import { useCallback, useMemo, useState, type ReactElement } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import { explorerLabelsOf } from "../labels/explorerLabelsOf.js";
import { PartStyles } from "../styles/PartStyles.js";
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
  language,
  labels: labelOverrides,
  className,
  style,
}: ConfigFileTreeProps): ReactElement {
  const labels: ExplorerLabels = useMemo(() => explorerLabelsOf(language, labelOverrides), [language, labelOverrides]);
  const tree: readonly FileTreeNode[] = useMemo(() => buildFileTree(files), [files]);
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
      {tree.length === 0 ? (
        <p className="hui-part-message">{labels.noFiles}</p>
      ) : (
        <ul>
          {tree.map((entry: FileTreeNode) => (
            <FileTreeBranch
              key={entry.path}
              entry={entry}
              depth={0}
              selectedFile={selectedFile}
              onSelectFile={onSelectFile}
              collapsed={collapsed}
              onToggle={onToggle}
              labels={labels}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
