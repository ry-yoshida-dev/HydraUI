import { buildFileTree, type ConfigFile, type FileTreeNode } from "@hydra-ui/core";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { PartRoot } from "@/components/PartRoot.js";
import { passesFilter } from "@/domain/filter/passesFilter.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";
import type { TreeMove } from "@/domain/tree/TreeMove.js";
import { treeMoveOf } from "@/domain/tree/treeMoveOf.js";
import type { TreeRow } from "@/domain/tree/TreeRow.js";
import { visibleTreeRowsOf } from "@/domain/tree/visibleTreeRowsOf.js";
import type { ConfigFileTreeProps } from "./ConfigFileTreeProps.js";
import { FileTreeRow } from "./FileTreeRow.js";

const NONE: ReadonlySet<string> = new Set();

/**
 * Tree of every YAML file in the config directory, folded by directory. Files and directories the current config uses
 * carry a filled dot and full contrast; the rest exist but are not used, and are dimmed with a hollow dot. While a
 * filter is applied, every directory holding a match stays open and cannot be folded.
 *
 * Tab stops at one row of the tree, and the keys move among the rows as in a file manager (see {@link treeMoveOf}).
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
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const isFiltered: boolean = filter.trim() !== "";
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(NONE);
  const shownCollapsed: ReadonlySet<string> = isFiltered ? NONE : collapsed;
  const rows: readonly TreeRow[] = useMemo(() => visibleTreeRowsOf(tree, shownCollapsed), [tree, shownCollapsed]);
  const [focusedPath, setFocusedPath] = useState<string | undefined>(undefined);
  // Row to give the focus once it is drawn, after a key moved to it.
  const focusRequest = useRef<string | undefined>(undefined);

  const isShown = (path: string | undefined): path is string => rows.some((row: TreeRow) => row.node.path === path);
  const tabStop: string | undefined = isShown(focusedPath) ? focusedPath : isShown(selectedFile) ? selectedFile : rows[0]?.node.path;

  useEffect(() => {
    const path: string | undefined = focusRequest.current;
    if (path === undefined) {
      return;
    }
    focusRequest.current = undefined;
    list.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)?.focus();
  });

  const setFolded = useCallback((path: string, isFolded: boolean) => {
    setCollapsed((previous: ReadonlySet<string>) => {
      const next: Set<string> = new Set(previous);
      if (isFolded) {
        next.add(path);
      } else {
        next.delete(path);
      }
      return next;
    });
  }, []);
  const onToggle = useCallback((path: string) => setFolded(path, !collapsed.has(path)), [collapsed, setFolded]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.altKey || event.ctrlKey || event.metaKey || tabStop === undefined) {
      return;
    }
    const move: TreeMove | undefined = treeMoveOf(rows, tabStop, event.key, !isFiltered);
    if (move === undefined) {
      return;
    }
    event.preventDefault();
    switch (move.kind) {
      case "focus":
        setFocusedPath(move.path);
        focusRequest.current = move.path;
        return;
      case "expand":
        setFolded(move.path, false);
        return;
      case "collapse":
        setFolded(move.path, true);
        return;
      default: {
        const unknown: never = move;
        throw new Error(`Unknown move ${JSON.stringify(unknown)}`);
      }
    }
  };

  return (
    <PartRoot root={root} partClassName="hui-file-tree" className={className} style={style} labels={labels} resetKey={files}>
      {rows.length === 0 ? (
        <p className="hui-part-message">{isFiltered ? labels.noMatchingFiles(filter.trim()) : labels.noFiles}</p>
      ) : (
        <div ref={list} role="tree" aria-label={labels.fileTree} onKeyDown={onKeyDown}>
          {rows.map((row: TreeRow) => (
            <FileTreeRow
              key={row.node.path}
              row={row}
              isTabStop={row.node.path === tabStop}
              selectedFile={selectedFile}
              onSelectFile={onSelectFile}
              isExpanded={!shownCollapsed.has(row.node.path)}
              onToggle={isFiltered ? undefined : onToggle}
              onFocus={setFocusedPath}
              query={filter}
            />
          ))}
        </div>
      )}
    </PartRoot>
  );
}
