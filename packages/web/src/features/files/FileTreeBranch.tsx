import type { FileTreeNode } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import type { FileTreeBranchProps } from "./FileTreeBranchProps.js";

/**
 * Row of one file or directory, with a directory's entries below it unless folded. Entries the current config does not
 * use are dimmed, so the live paths stand out from the dead ones.
 *
 * @returns The list item.
 */
export function FileTreeBranch(props: FileTreeBranchProps): ReactElement {
  const { entry, depth, selectedFile, onSelectFile, collapsed, onToggle, query, labels } = props;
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
          title={`${entry.path} · ${usage}`}
          disabled={onSelectFile === undefined}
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
  return (
    <li>
      <button
        type="button"
        className="hui-tree-row"
        data-kind="directory"
        data-in-use={entry.isInUse}
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? labels.collapse(entry.name) : labels.expand(entry.name)}, ${usage}`}
        title={`${entry.path}/ · ${usage}`}
        onClick={() => onToggle(entry.path)}
      >
        {guides}
        <span className="hui-tree-marker" aria-hidden="true">
          <svg className="hui-tree-chevron" viewBox="0 0 10 10">
            <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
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
