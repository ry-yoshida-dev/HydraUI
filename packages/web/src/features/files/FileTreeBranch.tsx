import type { FileTreeNode } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { Icon } from "@/components/icons/Icon.js";
import type { FileTreeBranchProps } from "./FileTreeBranchProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Row of one file or directory, with a directory's entries below it unless folded. Entries the current config does not
 * use are dimmed, so the live paths stand out from the dead ones. Where directories cannot be folded, their rows stay
 * in place, disabled, saying why.
 *
 * @returns The list item.
 */
export function FileTreeBranch(props: FileTreeBranchProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const { entry, depth, selectedFile, onSelectFile, collapsed, onToggle, query } = props;
  const usage: string = entry.isInUse ? labels.inUse : labels.unused;
  const guides: ReactElement[] = Array.from({ length: depth }, (_: unknown, index: number) => (
    <span key={index} className="hui-tree-guide" aria-hidden="true" />
  ));
  if (entry.kind === "file") {
    return (
      <li>
        <button
          type="button"
          className="hui-tree-row"
          data-kind="file"
          data-in-use={entry.isInUse}
          aria-current={entry.path === selectedFile}
          aria-label={`${entry.name}, ${usage}`}
          data-tooltip={`${entry.path} · ${usage}`}
          // aria-disabled rather than disabled, so the row still shows its tooltip.
          aria-disabled={onSelectFile === undefined ? true : undefined}
          onClick={() => onSelectFile?.(entry.path)}
        >
          {guides}
          <span className="hui-tree-marker" aria-hidden="true">
            <span className="hui-usage" data-in-use={entry.isInUse} />
          </span>
          <span className="hui-tree-name">
            <Highlighted text={entry.name} query={query} />
          </span>
        </button>
      </li>
    );
  }
  const isExpanded: boolean = !collapsed.has(entry.path);
  const tooltip: string = `${entry.path}/ · ${usage}`;
  return (
    <li>
      <button
        type="button"
        className="hui-tree-row"
        data-kind="directory"
        data-in-use={entry.isInUse}
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? labels.collapse(entry.name) : labels.expand(entry.name)}, ${usage}`}
        data-tooltip={onToggle === undefined ? `${tooltip}\n${labels.foldingWhileFiltering}` : tooltip}
        // aria-disabled rather than disabled, so the row still shows its tooltip saying why.
        aria-disabled={onToggle === undefined ? true : undefined}
        onClick={() => onToggle?.(entry.path)}
      >
        {guides}
        <span className="hui-tree-marker" aria-hidden="true">
          <Icon name="chevronDown" />
        </span>
        <span className="hui-tree-name">{entry.name}/</span>
      </button>
      {isExpanded ? (
        <ul>
          {entry.children.map((child: FileTreeNode) => (
            <FileTreeBranch key={child.path} {...props} entry={child} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
