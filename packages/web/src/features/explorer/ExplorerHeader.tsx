import { useEffect, useRef, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { IconButton } from "@/components/IconButton.js";
import { SegmentedControl } from "@/components/SegmentedControl.js";
import { TooltipLayer } from "@/components/TooltipLayer.js";
import { ConnectionDot } from "./ConnectionDot.js";
import type { ExplorerHeaderProps } from "./ExplorerHeaderProps.js";
import { UndoControls } from "./UndoControls.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Head of the explorer: the outline switch, undo and redo, the filter and the connection. While filtering, the filter
 * box takes the whole head until it is closed, and closing it gives the focus back to the button that opened it.
 *
 * @returns The header.
 */
export function ExplorerHeader({
  view,
  onViewChange,
  connection,
  isFiltering,
  query,
  onQueryChange,
  onFilterOpen,
  onFilterClose,
  undoSteps,
  redoSteps,
  onUndo,
  onRedo,
}: ExplorerHeaderProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const input = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const wasFiltering = useRef<boolean>(isFiltering);
  // The filter box takes the place of the button opening it, so the focus moves between them as it opens and closes.
  useEffect(() => {
    if (isFiltering) {
      input.current?.focus();
    } else if (wasFiltering.current) {
      searchButton.current?.focus();
    }
    wasFiltering.current = isFiltering;
  }, [isFiltering]);

  if (isFiltering) {
    return (
      <header ref={root} className="hui-explorer-header">
        <label className="hui-filter">
          <Icon name="search" />
          <input
            ref={input}
            type="search"
            value={query}
            placeholder={labels.filterPlaceholder}
            aria-label={labels.filter}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                onFilterClose();
              }
            }}
          />
        </label>
        <button type="button" className="hui-button" onClick={onFilterClose}>
          <Icon name="close" />
          {labels.closeFilter}
        </button>
      </header>
    );
  }
  return (
    <header ref={root} className="hui-explorer-header">
      <SegmentedControl
        options={[
          { value: "structure", content: labels.structure, label: labels.structure, tooltip: labels.structureDescription },
          { value: "files", content: labels.files, label: labels.files, tooltip: labels.filesDescription },
        ]}
        value={view}
        onChange={(value: string) => onViewChange(value === "files" ? "files" : "structure")}
        label={labels.view}
      />
      <span className="hui-header-tools">
        <UndoControls undoSteps={undoSteps} redoSteps={redoSteps} onUndo={onUndo} onRedo={onRedo} />
        <span className="hui-header-divider" />
        <IconButton ref={searchButton} icon="search" label={labels.filter} tooltip={labels.filterTooltip} onClick={onFilterOpen} />
        <ConnectionDot connection={connection} />
      </span>
      <TooltipLayer scope={root} />
    </header>
  );
}
