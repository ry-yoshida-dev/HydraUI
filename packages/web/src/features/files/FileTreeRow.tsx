import type { KeyboardEvent, ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { Icon } from "@/components/icons/Icon.js";
import type { FileTreeRowProps } from "./FileTreeRowProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Row of one file or directory of the tree. Entries the current config does not use are dimmed, so the live paths stand
 * out from the dead ones. Picking a file chooses it and picking a directory folds or unfolds it, by click, Enter or
 * Space; where directories cannot be folded, their rows say why.
 *
 * @returns The row.
 */
export function FileTreeRow({
  row,
  isTabStop,
  selectedFile,
  onSelectFile,
  isExpanded,
  onToggle,
  onFocus,
  query,
}: FileTreeRowProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const { node } = row;
  const usage: string = node.isInUse ? labels.inUse : labels.unused;
  const isFile: boolean = node.kind === "file";
  const activate = (): void => {
    if (isFile) {
      onSelectFile?.(node.path);
    } else {
      onToggle?.(node.path);
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  };
  const tooltip: string = isFile
    ? `${node.path} · ${usage}`
    : onToggle === undefined
      ? `${node.path}/ · ${usage}\n${labels.foldingWhileFiltering}`
      : `${node.path}/ · ${usage}`;
  const isDisabled: boolean = isFile ? onSelectFile === undefined : onToggle === undefined;
  return (
    <div
      role="treeitem"
      className="hui-tree-row"
      data-kind={node.kind}
      data-path={node.path}
      data-in-use={node.isInUse}
      tabIndex={isTabStop ? 0 : -1}
      aria-level={row.level}
      aria-posinset={row.position}
      aria-setsize={row.setSize}
      aria-expanded={isFile ? undefined : isExpanded}
      aria-selected={isFile ? node.path === selectedFile : undefined}
      aria-label={`${node.name}, ${usage}`}
      data-tooltip={tooltip}
      // Still focusable while disabled, so the row shows its tooltip saying why and the arrow keys pass through it.
      aria-disabled={isDisabled ? true : undefined}
      onClick={activate}
      onKeyDown={onKeyDown}
      onFocus={() => onFocus(node.path)}
    >
      {Array.from({ length: row.level - 1 }, (_: unknown, index: number) => (
        <span key={index} className="hui-tree-guide" aria-hidden="true" />
      ))}
      <span className="hui-tree-marker" aria-hidden="true">
        {isFile ? <span className="hui-usage" data-in-use={node.isInUse} /> : <Icon name="chevronDown" />}
      </span>
      <span className="hui-tree-name">{isFile ? <Highlighted text={node.name} query={query} /> : `${node.name}/`}</span>
    </div>
  );
}
