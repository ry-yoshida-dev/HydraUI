import { useEffect, useRef, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { IconButton } from "@/components/IconButton.js";
import { SegmentedControl } from "@/components/SegmentedControl.js";
import { Toggle } from "@/components/Toggle.js";
import { ConnectionDot } from "./ConnectionDot.js";
import type { ExplorerHeaderProps } from "./ExplorerHeaderProps.js";

/**
 * Head of the explorer: the outline switch, the filter, the connection and the auto apply switch. While filtering, the
 * filter box takes the whole head until it is closed.
 *
 * @returns The header.
 */
export function ExplorerHeader({
  view,
  onViewChange,
  connection,
  isAutoApply,
  onAutoApplyChange,
  isFiltering,
  query,
  onQueryChange,
  onFilterOpen,
  onFilterClose,
  labels,
}: ExplorerHeaderProps): ReactElement {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isFiltering) {
      input.current?.focus();
    }
  }, [isFiltering]);

  if (isFiltering) {
    return (
      <header className="hui-explorer-header">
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
    <header className="hui-explorer-header">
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
        <IconButton icon="search" label={labels.filter} tooltip={labels.filterTooltip} onClick={onFilterOpen} />
        <ConnectionDot connection={connection} labels={labels} />
        <Toggle
          isOn={isAutoApply}
          onChange={onAutoApplyChange}
          text={labels.autoApply}
          label={labels.autoApply}
          tooltip={labels.autoApplyDescription}
        />
      </span>
    </header>
  );
}
